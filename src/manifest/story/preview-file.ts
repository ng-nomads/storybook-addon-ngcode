/**
 * Reads the Storybook preview file without running it: the project args and
 * parameters, and the `manifest` option of `ngcode({ ... })` in
 * `definePreview({ addons: [...] })`.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type * as TS from 'typescript';

import { calleeName, propertyOf, unwrapExpression } from '../typescript/ast-helpers';
import { type LiteralContext, literalValue } from '../typescript/literal-value';
import type { TypeTools } from '../typescript/type-text';
import { type Annotations, objectOf, readAnnotations } from './annotations';

const PREVIEW_NAMES = ['preview.ts', 'preview.tsx', 'preview.mts', 'preview.js', 'preview.jsx', 'preview.mjs'];
const PACKAGE_NAME = '@ng-nomads/storybook-addon-ngcode';

/** The preview file of the config folder, when there is one. */
export function findPreviewFile(configDir: string): string | undefined {
  return PREVIEW_NAMES.map((name) => join(configDir, name)).find((path) => existsSync(path));
}

/** A quick check without a parser: false when the file cannot turn the manifest on. */
export function mayEnableManifest(previewFile: string | undefined): boolean {
  return !!previewFile && /\bmanifest\s*:/.test(readFileSync(previewFile, 'utf8'));
}

/** The object of `export default ...` in the preview file. */
function previewObject(tools: LiteralContext, file: TS.SourceFile): TS.ObjectLiteralExpression | undefined {
  for (const statement of file.statements) {
    if (tools.ts.isExportAssignment(statement) && !statement.isExportEquals) return objectOf(tools, statement.expression);
  }
  return undefined;
}

/** The local names that the addon is imported as. */
function addonNames(tools: LiteralContext, file: TS.SourceFile): Set<string> {
  const { ts } = tools;
  const names = new Set<string>();
  for (const statement of file.statements) {
    if (!ts.isImportDeclaration(statement) || !ts.isStringLiteral(statement.moduleSpecifier)) continue;
    if (statement.moduleSpecifier.text !== PACKAGE_NAME) continue;
    const clause = statement.importClause;
    if (clause?.name) names.add(clause.name.text);
  }
  return names;
}

/** The `manifest` option of the `ngcode(...)` call in the `addons` list of the preview. */
export function previewManifestOption(tools: LiteralContext, file: TS.SourceFile): unknown {
  const { ts } = tools;
  const object = previewObject(tools, file);
  if (!object) return undefined;
  const names = addonNames(tools, file);
  const addons = propertyOf(ts, object, 'addons');
  const list = addons && unwrapExpression(ts, addons);
  if (!list || !ts.isArrayLiteralExpression(list)) return undefined;
  for (const element of list.elements) {
    const name = calleeName(ts, element);
    if (!name || !names.has(name) || !ts.isCallExpression(element)) continue;
    const options = objectOf(tools, element.arguments[0]);
    const manifest = options && propertyOf(ts, options, 'manifest');
    return manifest && literalValue(tools, manifest);
  }
  return undefined;
}

/** The project annotations of the preview file. Empty when there is no file. */
export function readPreview(tools: TypeTools, file: TS.SourceFile | undefined): Annotations {
  return readAnnotations(tools, file && previewObject(tools, file));
}
