/**
 * Reads literal values from the syntax tree: strings, numbers, booleans, null,
 * arrays and plain objects. A part that is not a literal becomes `COMPUTED`; the
 * value is never guessed. A `const` with a literal value is followed.
 */
import type * as TS from 'typescript';

import { nameText, unwrapExpression } from './ast-helpers';
import type { TypeScript } from './load-typescript';

/** The marker for a value that only the browser knows. */
export const COMPUTED: unique symbol = Symbol('computed');

export interface LiteralContext {
  ts: TypeScript;
  checker?: TS.TypeChecker;
}

/** How deep `const` references are followed. */
const MAX_DEPTH = 8;

/** The literal value of `node`; parts that are not literals are `COMPUTED`. */
export function literalValue(context: LiteralContext, node: TS.Expression, depth = 0): unknown {
  const { ts } = context;
  const expression = unwrapExpression(ts, node);
  if (ts.isStringLiteral(expression) || ts.isNoSubstitutionTemplateLiteral(expression)) return expression.text;
  if (ts.isNumericLiteral(expression)) return Number(expression.text);
  if (expression.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (expression.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (expression.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isPrefixUnaryExpression(expression)) return signedNumber(context, expression);
  if (ts.isArrayLiteralExpression(expression)) return arrayValue(context, expression, depth);
  if (ts.isObjectLiteralExpression(expression)) return objectValue(context, expression, depth);
  if (ts.isIdentifier(expression)) return identifierValue(context, expression, depth);
  return COMPUTED;
}

/** `-1` and `+1`. */
function signedNumber(context: LiteralContext, node: TS.PrefixUnaryExpression): unknown {
  const { ts } = context;
  if (!ts.isNumericLiteral(node.operand)) return COMPUTED;
  if (node.operator === ts.SyntaxKind.MinusToken) return -Number(node.operand.text);
  if (node.operator === ts.SyntaxKind.PlusToken) return Number(node.operand.text);
  return COMPUTED;
}

function arrayValue(context: LiteralContext, node: TS.ArrayLiteralExpression, depth: number): unknown {
  if (node.elements.some((element) => context.ts.isSpreadElement(element))) return COMPUTED;
  return node.elements.map((element) =>
    context.ts.isOmittedExpression(element) ? undefined : literalValue(context, element, depth),
  );
}

/** A plain object. A spread or a computed key makes the whole object `COMPUTED`. */
export function objectValue(context: LiteralContext, node: TS.ObjectLiteralExpression, depth = 0): unknown {
  const { ts } = context;
  const result: Record<string, unknown> = {};
  for (const property of node.properties) {
    const key = nameText(ts, property.name as TS.PropertyName | undefined);
    if (key === undefined || ts.isSpreadAssignment(property)) return COMPUTED;
    if (ts.isPropertyAssignment(property)) result[key] = literalValue(context, property.initializer, depth);
    else if (ts.isShorthandPropertyAssignment(property)) result[key] = identifierValue(context, property.name, depth);
    else result[key] = COMPUTED;
  }
  return result;
}

/** `undefined`, or the value of a `const` with a literal initializer. */
function identifierValue(context: LiteralContext, node: TS.Identifier, depth: number): unknown {
  if (node.text === 'undefined') return undefined;
  const declaration = constDeclaration(context, node);
  if (!declaration?.initializer || depth >= MAX_DEPTH) return COMPUTED;
  return literalValue(context, declaration.initializer, depth + 1);
}

/** The `const name = ...` declaration that `node` refers to. */
export function constDeclaration(context: LiteralContext, node: TS.Identifier): TS.VariableDeclaration | undefined {
  const { ts, checker } = context;
  let symbol = checker?.getSymbolAtLocation(node);
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker!.getAliasedSymbol(symbol);
  const declaration = symbol?.valueDeclaration;
  if (!declaration || !ts.isVariableDeclaration(declaration)) return undefined;
  const list = declaration.parent;
  return ts.isVariableDeclarationList(list) && list.flags & ts.NodeFlags.Const ? declaration : undefined;
}

/** True when `value` holds `COMPUTED` at any depth. */
export function hasComputed(value: unknown, seen = new Set<object>()): boolean {
  if (value === COMPUTED) return true;
  if (!value || typeof value !== 'object' || seen.has(value)) return false;
  seen.add(value);
  return Object.values(value).some((item) => hasComputed(item, seen));
}

/** The source text of `node` when it is a literal, else `computed`. A `const` is followed. */
export function literalText(context: LiteralContext, node: TS.Expression): string {
  if (hasComputed(literalValue(context, node))) return 'computed';
  const expression = unwrapExpression(context.ts, node);
  if (context.ts.isIdentifier(expression) && expression.text !== 'undefined') {
    const initializer = constDeclaration(context, expression)?.initializer;
    if (initializer) return literalText(context, initializer);
  }
  return expression.getText();
}
