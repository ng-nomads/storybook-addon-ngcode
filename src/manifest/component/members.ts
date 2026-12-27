/**
 * The class members that can be part of the component API: own properties and
 * accessors first, then those of the base classes. This is the order that Angular
 * uses for the inputs and outputs of the compiled definition.
 */
import type * as TS from 'typescript';

import { calleeName, isStatic, nameText, unwrapExpression } from '../typescript/ast-helpers';
import type { TypeTools } from '../typescript/type-text';

/** One member and the function that makes its value, for example `input.required`. */
export interface ClassMember {
  node: TS.ClassElement;
  name: string;
  /** The initializer call, when the value is made by a call. */
  call?: TS.CallExpression;
  /** The called name, for example `input`, `model.required` or `signal`. */
  callee?: string;
}

/** How many base classes are read at most. */
const MAX_BASES = 5;

/** The initializer call of a property, without `as` and parentheses. */
function initializerCall(tools: TypeTools, node: TS.ClassElement): TS.CallExpression | undefined {
  if (!tools.ts.isPropertyDeclaration(node) || !node.initializer) return undefined;
  const value = unwrapExpression(tools.ts, node.initializer);
  return tools.ts.isCallExpression(value) ? value : undefined;
}

/** True when the node has at least one decorator. */
function isDecorated(tools: TypeTools, node: TS.ClassElement): boolean {
  return tools.ts.canHaveDecorators(node) && (tools.ts.getDecorators(node)?.length ?? 0) > 0;
}

/**
 * The instance properties and accessors that are declared in one class. Of a
 * getter and setter pair, the one with the decorator is kept.
 */
function ownMembers(tools: TypeTools, declaration: TS.ClassLikeDeclaration): ClassMember[] {
  const { ts } = tools;
  const members = new Map<string, ClassMember>();
  for (const node of declaration.members) {
    const isField = ts.isPropertyDeclaration(node) || ts.isGetAccessor(node) || ts.isSetAccessor(node);
    const name = nameText(ts, node.name);
    if (!isField || name === undefined || isStatic(ts, node)) continue;
    if (members.has(name) && !isDecorated(tools, node)) continue;
    const call = initializerCall(tools, node);
    members.set(name, { node, name, call, callee: calleeName(ts, call) });
  }
  return [...members.values()];
}

/** The class that `declaration` extends, when its source is in the program. */
export function baseClassOf(
  tools: TypeTools,
  declaration: TS.ClassLikeDeclaration,
): TS.ClassDeclaration | undefined {
  const { ts, checker } = tools;
  const clause = declaration.heritageClauses?.find((item) => item.token === ts.SyntaxKind.ExtendsKeyword);
  const expression = clause?.types[0]?.expression;
  if (!expression) return undefined;
  let symbol = checker.getSymbolAtLocation(expression);
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  return symbol?.declarations?.find(
    (item): item is TS.ClassDeclaration => ts.isClassDeclaration(item) && !item.getSourceFile().isDeclarationFile,
  );
}

/** The members of the class and of its base classes; a name is listed once. */
export function classMembers(tools: TypeTools, declaration: TS.ClassLikeDeclaration): ClassMember[] {
  const members: ClassMember[] = [];
  const names = new Set<string>();
  let current: TS.ClassLikeDeclaration | undefined = declaration;
  for (let depth = 0; current && depth <= MAX_BASES; depth++) {
    for (const member of ownMembers(tools, current)) {
      if (names.has(member.name)) continue;
      names.add(member.name);
      members.push(member);
    }
    current = baseClassOf(tools, current);
  }
  return members;
}

/** The members that hold an accessor pair once: the setter carries the decorator. */
export function membersByName(members: ClassMember[]): Map<string, ClassMember> {
  return new Map(members.map((member) => [member.name, member]));
}
