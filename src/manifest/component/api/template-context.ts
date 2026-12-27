/**
 * The context type of a template query. It comes from the static
 * `ngTemplateContextGuard` of the locator directive, else from the type argument
 * of `TemplateRef<C>`.
 */
import type * as TS from 'typescript';

import type { TemplateContext } from '../../manifest-types';
import { propertiesOf, typeArguments, typeName, typeText, type TypeTools } from '../../typescript/type-text';

/** The class declaration that an identifier refers to. */
function classOf(tools: TypeTools, node: TS.Expression): TS.ClassDeclaration | undefined {
  const { ts, checker } = tools;
  let symbol = checker.getSymbolAtLocation(node);
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  return symbol?.declarations?.find((item): item is TS.ClassDeclaration => ts.isClassDeclaration(item));
}

/** The type in `ctx is T` of the static `ngTemplateContextGuard` method. */
function guardType(tools: TypeTools, locator: TS.Expression): TS.Type | undefined {
  const { ts, checker } = tools;
  const declaration = classOf(tools, locator);
  const guard = declaration?.members.find(
    (member): member is TS.MethodDeclaration =>
      ts.isMethodDeclaration(member) && member.name.getText() === 'ngTemplateContextGuard',
  );
  if (!guard?.type || !ts.isTypePredicateNode(guard.type) || !guard.type.type) return undefined;
  return checker.getTypeFromTypeNode(guard.type.type);
}

/** True when the checker gives a useful type (not `any` or `unknown`). */
function isKnown(tools: TypeTools, type: TS.Type | undefined): type is TS.Type {
  return !!type && !(type.flags & (tools.ts.TypeFlags.Any | tools.ts.TypeFlags.Unknown));
}

/** The context of the template, when the source gives it. */
export function contextOf(
  tools: TypeTools,
  locator: TS.Expression,
  result: TS.Type | undefined,
): TemplateContext | undefined {
  let context = guardType(tools, locator);
  if (!isKnown(tools, context) && result && typeName(result) === 'TemplateRef') {
    context = typeArguments(tools, result)[0];
  }
  if (!isKnown(tools, context)) return undefined;
  return { type: typeText(tools, context) ?? 'unknown', properties: propertiesOf(tools, context, locator) };
}
