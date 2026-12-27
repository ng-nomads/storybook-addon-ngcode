/**
 * Finds the meta and the story exports in a stories file: CSF 3
 * (`export default meta`, `export const Story = {...}`), CSF 2 functions and
 * CSF Next (`preview.meta(...)`, `meta.story(...)`).
 */
import type * as TS from 'typescript';

import { docsOf } from '../typescript/ast-helpers';
import { literalValue } from '../typescript/literal-value';
import type { TypeTools } from '../typescript/type-text';
import { type Annotations, isMetaCall, isStoryCall, objectOf, readAnnotations } from './annotations';
import { renderTemplateOf } from './render-template';

export interface CsfStory extends Annotations {
  description?: string;
}

export interface CsfFile {
  meta: Annotations;
  /** Gives the story of an export name, or undefined when it is not found. */
  story(exportName: string): CsfStory | undefined;
}

/** The object of `export default ...`, else of a `const x = preview.meta(...)`. */
function metaObject(tools: TypeTools, file: TS.SourceFile): TS.ObjectLiteralExpression | undefined {
  const { ts } = tools;
  for (const statement of file.statements) {
    if (ts.isExportAssignment(statement) && !statement.isExportEquals) return objectOf(tools, statement.expression);
  }
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    const meta = statement.declarationList.declarations.find((item) => isMetaCall(tools, item.initializer));
    if (meta) return objectOf(tools, meta.initializer);
  }
  return undefined;
}

/** The exported `const` with the name `exportName`. */
function exportedConst(tools: TypeTools, file: TS.SourceFile, exportName: string): TS.VariableDeclaration | undefined {
  const { ts } = tools;
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    const exported = statement.modifiers?.some((item) => item.kind === ts.SyntaxKind.ExportKeyword);
    const found = statement.declarationList.declarations.find((item) => item.name.getText() === exportName);
    if (exported && found) return found;
  }
  return undefined;
}

/** `Story.args = {...}` and `Story.parameters = {...}` after a CSF 2 function. */
function assignedAnnotation(tools: TypeTools, file: TS.SourceFile, exportName: string, key: string): unknown {
  const { ts } = tools;
  for (const statement of file.statements) {
    if (!ts.isExpressionStatement(statement) || !ts.isBinaryExpression(statement.expression)) continue;
    const { left, right, operatorToken } = statement.expression;
    if (operatorToken.kind !== ts.SyntaxKind.EqualsToken || !ts.isPropertyAccessExpression(left)) continue;
    if (left.expression.getText() === exportName && left.name.text === key) return literalValue(tools, right);
  }
  return undefined;
}

/** The annotations of one story export. */
function readStory(tools: TypeTools, file: TS.SourceFile, exportName: string): CsfStory | undefined {
  const { ts } = tools;
  const declaration = exportedConst(tools, file, exportName);
  const initializer = declaration?.initializer;
  if (!declaration || !initializer) return undefined;
  const docs = docsOf(ts, tools.checker, declaration.name);
  if (ts.isArrowFunction(initializer) || ts.isFunctionExpression(initializer)) {
    const args = assignedAnnotation(tools, file, exportName, 'args');
    const parameters = assignedAnnotation(tools, file, exportName, 'parameters');
    return { args, parameters, render: renderTemplateOf(tools, initializer), description: docs.description };
  }
  const object = objectOf(tools, initializer);
  if (!object && !isStoryCall(tools, initializer)) return undefined;
  return { ...readAnnotations(tools, object), description: docs.description };
}

/** Reads the meta and gives access to the stories of one file. */
export function readCsf(tools: TypeTools, file: TS.SourceFile): CsfFile {
  return {
    meta: readAnnotations(tools, metaObject(tools, file)),
    story: (exportName) => readStory(tools, file, exportName),
  };
}
