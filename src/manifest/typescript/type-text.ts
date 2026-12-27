/**
 * Type helpers on top of the type checker: the text of a type, and the value type
 * inside Angular wrappers such as `InputSignal<T>` or `EventEmitter<T>`.
 */
import type * as TS from 'typescript';

import type { TypeScript } from './load-typescript';

/** For each Angular wrapper type: the type argument that holds the value. */
const VALUE_ARGUMENT: Record<string, number> = {
  InputSignal: 0,
  InputSignalWithTransform: 1,
  ModelSignal: 0,
  OutputEmitterRef: 0,
  OutputRef: 0,
  EventEmitter: 0,
  Signal: 0,
  WritableSignal: 0,
};

/** Types that hold many results: the element type is the first argument. */
const LIST_TYPES = new Set(['ReadonlyArray', 'Array', 'QueryList']);

export interface TypeTools {
  ts: TypeScript;
  checker: TS.TypeChecker;
}

/** The name of the type: its alias, else its symbol. */
export function typeName(type: TS.Type): string | undefined {
  return type.aliasSymbol?.name ?? type.getSymbol()?.name;
}

/** The type arguments of a generic type, or an empty list. */
export function typeArguments(tools: TypeTools, type: TS.Type): readonly TS.Type[] {
  if (type.aliasTypeArguments?.length) return type.aliasTypeArguments;
  const isReference = (type as TS.ObjectType).objectFlags & tools.ts.ObjectFlags.Reference;
  return isReference ? tools.checker.getTypeArguments(type as TS.TypeReference) : [];
}

/** The text of `type`, or undefined when the checker does not know it (`any`). */
export function typeText(tools: TypeTools, type: TS.Type | undefined): string | undefined {
  if (!type || type.flags & tools.ts.TypeFlags.Any) return undefined;
  const flags = tools.ts.TypeFormatFlags.NoTruncation | tools.ts.TypeFormatFlags.UseAliasDefinedOutsideCurrentScope;
  return tools.checker.typeToString(type, undefined, flags);
}

/** The value type inside an Angular wrapper, or the type itself. */
export function valueType(tools: TypeTools, type: TS.Type): TS.Type {
  const name = typeName(type);
  const index = name === undefined ? undefined : VALUE_ARGUMENT[name];
  return (index !== undefined && typeArguments(tools, type)[index]) || type;
}

/** The element type of a list type (`readonly T[]`, `QueryList<T>`), or the type itself. */
export function elementType(tools: TypeTools, type: TS.Type): TS.Type {
  const name = typeName(type);
  if (name && LIST_TYPES.has(name)) return typeArguments(tools, type)[0] ?? type;
  return type;
}

/** The declared or inferred type of a class member. */
export function memberType(tools: TypeTools, member: TS.ClassElement): TS.Type | undefined {
  return member.name ? tools.checker.getTypeAtLocation(member.name) : undefined;
}

/** The type of the first parameter of a function value, for example a transform. */
export function firstParameterType(tools: TypeTools, node: TS.Expression): TS.Type | undefined {
  const signature = tools.checker.getTypeAtLocation(node).getCallSignatures()[0];
  const parameter = signature?.getParameters()[0];
  return parameter ? tools.checker.getTypeOfSymbolAtLocation(parameter, node) : undefined;
}

/** The properties of a type and their types, for a template context. */
export function propertiesOf(tools: TypeTools, type: TS.Type, at: TS.Node): { name: string; type: string }[] {
  return tools.checker.getPropertiesOfType(type).map((symbol) => ({
    name: symbol.name,
    type: typeText(tools, tools.checker.getTypeOfSymbolAtLocation(symbol, at)) ?? 'unknown',
  }));
}
