/**
 * Facts shared by inputs, outputs and queries: the options object of a call or
 * decorator, the docs, and the type with a fallback to the written type.
 */
import type * as TS from 'typescript';

import type { Origin } from '../../manifest-types';
import { docsOf, type Docs, unwrapExpression } from '../../typescript/ast-helpers';
import { typeText, type TypeTools } from '../../typescript/type-text';
import type { ClassMember } from '../members';

/** The object literal argument at `index`, when there is one. */
export function optionsAt(
  tools: TypeTools,
  args: readonly TS.Expression[] | undefined,
  index: number,
): TS.ObjectLiteralExpression | undefined {
  const node = args?.[index] && unwrapExpression(tools.ts, args[index]);
  return node && tools.ts.isObjectLiteralExpression(node) ? node : undefined;
}

/** The arguments of a decorator call on the member. */
export function decoratorArgs(call: TS.CallExpression | undefined): readonly TS.Expression[] {
  return call?.arguments ?? [];
}

/** The docs of the member. */
export function memberDocs(tools: TypeTools, member: ClassMember): Docs {
  return docsOf(tools.ts, tools.checker, member.node.name);
}

export interface TypeFact {
  type?: string;
  origin: Origin;
}

/** The checker type text; else the written type text; else nothing. */
export function typeFact(tools: TypeTools, type: TS.Type | undefined, written: TS.Node | undefined): TypeFact {
  const text = typeText(tools, type);
  if (text !== undefined) return { type: text, origin: 'types' };
  return { type: written?.getText(), origin: 'source' };
}

/** The written type of a property, or of the parameter of a setter. */
export function writtenType(tools: TypeTools, node: TS.ClassElement): TS.TypeNode | undefined {
  const { ts } = tools;
  if (ts.isPropertyDeclaration(node) || ts.isGetAccessor(node)) return node.type;
  if (ts.isSetAccessor(node)) return node.parameters[0]?.type;
  return undefined;
}

/** The initializer of a property, when there is one. */
export function initializerOf(tools: TypeTools, node: TS.ClassElement): TS.Expression | undefined {
  return tools.ts.isPropertyDeclaration(node) ? node.initializer : undefined;
}
