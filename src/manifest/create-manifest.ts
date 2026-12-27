/**
 * Makes `manifests/ngcode.json` from the Storybook index entries at build time.
 * There is no browser and no `ɵcmp`: the components and stories are read from
 * their TypeScript source, and the panel generators make the code of each state.
 */
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { collectComponents, type IndexEntry } from './collect';
import { MANIFEST_SCHEMA_VERSION, type NgCodeManifest } from './manifest-types';
import { isManifestOn, manifestOptions } from './options';
import { findPreviewFile, previewManifestOption, readPreview } from './story/preview-file';
import { createProgram, findTsconfig, loadTypeScript, projectConfig, type TypeScript } from './typescript/load-typescript';
import { Warnings } from './warnings';

declare const __NGCODE_VERSION__: string | undefined;

export const GENERATOR = {
  name: '@ng-nomads/storybook-addon-ngcode',
  version: typeof __NGCODE_VERSION__ === 'string' ? __NGCODE_VERSION__ : '0.0.0-dev',
};

export interface CreateInput {
  entries: IndexEntry[];
  projectRoot: string;
  configDir: string;
  /** The `manifest` addon option of `main.ts`; undefined when it is not set. */
  mainOption: unknown;
  log: (message: string) => void;
}

const STORIES_FILE = /\.(m?[jt]sx?)$/;

/** The story entries of stories files that TypeScript can read. */
export function storyEntries(entries: IndexEntry[]): IndexEntry[] {
  return entries.filter(
    (entry) => entry.type === 'story' && entry.subtype !== 'test' && STORIES_FILE.test(entry.importPath),
  );
}

/** The option: `main.ts` first, else `ngcode({ manifest })` in the preview file. */
function resolveOption(ts: TypeScript, input: CreateInput, previewFile: string | undefined): unknown {
  if (input.mainOption !== undefined || !previewFile) return input.mainOption;
  const text = readFileSync(previewFile, 'utf8');
  const file = ts.createSourceFile(previewFile, text, ts.ScriptTarget.Latest, true);
  return previewManifestOption({ ts }, file);
}

/** The tsconfig file: the option, else the one of the config folder, else the root one. */
function tsconfigOf(input: CreateInput, option: unknown): string | undefined {
  const chosen = manifestOptions(option).tsconfig;
  return findTsconfig([
    chosen && resolve(input.projectRoot, chosen),
    join(input.configDir, 'tsconfig.json'),
    join(input.projectRoot, 'tsconfig.json'),
  ]);
}

/** The manifest, or undefined when the option is off. */
export async function createManifest(input: CreateInput): Promise<NgCodeManifest | undefined> {
  const ts = await loadTypeScript(input.projectRoot);
  const previewFile = findPreviewFile(input.configDir);
  const option = resolveOption(ts, input, previewFile);
  if (!isManifestOn(option)) return undefined;
  const entries = storyEntries(input.entries);
  const files = [...new Set(entries.map((entry) => resolve(input.projectRoot, entry.importPath)))];
  const config = projectConfig(ts, tsconfigOf(input, option));
  const roots = [...files, ...(previewFile ? [previewFile] : []), ...config.declarationFiles];
  const program = createProgram(ts, roots, config.options);
  const tools = { ts, checker: program.getTypeChecker() };
  const warnings = new Warnings(input.log);
  const preview = readPreview(tools, previewFile ? program.getSourceFile(previewFile) : undefined);
  const components = collectComponents({ tools, program, projectRoot: input.projectRoot, preview, warnings }, entries);
  return { schemaVersion: MANIFEST_SCHEMA_VERSION, generator: GENERATOR, components, warnings: warnings.list };
}
