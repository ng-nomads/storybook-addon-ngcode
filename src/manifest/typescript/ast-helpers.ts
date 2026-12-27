/**
 * Small helpers for the TypeScript syntax tree: names, object properties,
 * decorators, modifiers and JSDoc.
 */
import type * as TS from 'typescript';

import type { TypeScript } from './load-typescript';

/** The expression without parentheses, `as`, `satisfies` and `!`. */
export function unwrapExpression(ts: TypeScript, node: TS.Expression): TS.Expression {
  let current = node;
  while (
    ts.isParenthesizedExpression(current) ||
    ts.isAsExpression(current) ||
    ts.isSatisfiesExpression(current) ||
    ts.isNonNullExpression(current) ||
    ts.isTypeAssertionExpression(current)
  ) {
    current = current.expression;
  }
  return current;
}

/** `input`, `input.required` or `meta.story`: the called name, or undefined. */
export function calleeName(ts: TypeScript, node: TS.Node | undefined): string | undefined {
  if (!node || !ts.isCallExpression(node)) return undefined;
  const callee = node.expression;
  if (ts.isIdentifier(callee)) return callee.text;
  if (ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression)) {
    return `${callee.expression.text}.${callee.name.text}`;
  }
  return undefined;
}

/** The text of a property name, or undefined for a computed name. */
export function nameText(ts: TypeScript, name: TS.PropertyName | undefined): string | undefined {
  if (!name) return undefined;
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) return name.text;
  if (ts.isPrivateIdentifier(name)) return name.text;
  return undefined;
}

/** The value of the property `key` of an object literal. */
export function propertyOf(
  ts: TypeScript,
  object: TS.ObjectLiteralExpression,
  key: string,
): TS.Expression | undefined {
  for (const property of object.properties) {
    if (ts.isPropertyAssignment(property) && nameText(ts, property.name) === key) return property.initializer;
    if (ts.isShorthandPropertyAssignment(property) && property.name.text === key) return property.name;
  }
  return undefined;
}

/** The text of a string literal or a template literal without `${}`. */
export function stringOf(ts: TypeScript, node: TS.Node | undefined): string | undefined {
  if (!node) return undefined;
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) return node.text;
  return undefined;
}

/** The call of the decorator `@name(...)` on `node`, or undefined. */
export function decoratorCall(ts: TypeScript, node: TS.Node, name: string): TS.CallExpression | undefined {
  const decorators = ts.canHaveDecorators(node) ? (ts.getDecorators(node) ?? []) : [];
  for (const decorator of decorators) {
    const call = decorator.expression;
    if (!ts.isCallExpression(call)) continue;
    const called = calleeName(ts, call);
    if (called === name || called?.endsWith(`.${name}`)) return call;
  }
  return undefined;
}

/** True when the member is private, protected or uses a `#name`. */
export function isHidden(ts: TypeScript, member: TS.ClassElement): boolean {
  if (member.name && ts.isPrivateIdentifier(member.name)) return true;
  const modifiers = ts.canHaveModifiers(member) ? (ts.getModifiers(member) ?? []) : [];
  return modifiers.some(
    (modifier) =>
      modifier.kind === ts.SyntaxKind.PrivateKeyword || modifier.kind === ts.SyntaxKind.ProtectedKeyword,
  );
}

/** True when the member is `static`. */
export function isStatic(ts: TypeScript, member: TS.ClassElement): boolean {
  const modifiers = ts.canHaveModifiers(member) ? (ts.getModifiers(member) ?? []) : [];
  return modifiers.some((modifier) => modifier.kind === ts.SyntaxKind.StaticKeyword);
}

export interface Docs {
  description?: string;
  deprecated?: string;
}

/** The JSDoc text and the `@deprecated` text of a declaration. */
export function docsOf(ts: TypeScript, checker: TS.TypeChecker, name: TS.Node | undefined): Docs {
  const symbol = name ? checker.getSymbolAtLocation(name) : undefined;
  if (!symbol) return {};
  const description = ts.displayPartsToString(symbol.getDocumentationComment(checker)).trim();
  const tag = symbol.getJsDocTags(checker).find((item) => item.name === 'deprecated');
  return {
    ...(description ? { description } : {}),
    ...(tag ? { deprecated: ts.displayPartsToString(tag.text ?? []).trim() } : {}),
  };
}
