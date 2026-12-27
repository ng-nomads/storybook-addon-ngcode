/**
 * Finds the class of `component: X` in a stories file through the type checker,
 * so imports, aliases and barrel files are followed.
 */
import type * as TS from 'typescript';

import { unwrapExpression } from '../typescript/ast-helpers';
import type { TypeTools } from '../typescript/type-text';

/** The result: a class in a source file, a compiled class, or nothing. */
export type ComponentClass =
  | { kind: 'source'; node: TS.ClassDeclaration }
  | { kind: 'declaration'; name: string; file: string }
  | { kind: 'none' };

/** True when a class in a `.d.ts` file has the compiled `ɵcmp` field. */
function isCompiledComponent(node: TS.ClassDeclaration): boolean {
  return node.members.some((member) => member.name?.getText() === 'ɵcmp');
}

/** The class declaration of the `component` value. */
export function componentClass(tools: TypeTools, component: TS.Expression | undefined): ComponentClass {
  const { ts, checker } = tools;
  const node = component && unwrapExpression(ts, component);
  if (!node) return { kind: 'none' };
  let symbol = checker.getSymbolAtLocation(node);
  if (symbol && symbol.flags & ts.SymbolFlags.Alias) symbol = checker.getAliasedSymbol(symbol);
  const declaration = symbol?.declarations?.find((item): item is TS.ClassDeclaration => ts.isClassDeclaration(item));
  if (!declaration) return { kind: 'none' };
  const file = declaration.getSourceFile();
  if (!file.isDeclarationFile) return { kind: 'source', node: declaration };
  if (!isCompiledComponent(declaration)) return { kind: 'none' };
  return { kind: 'declaration', name: declaration.name?.text ?? 'default', file: file.fileName };
}
