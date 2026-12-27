/**
 * Loads the TypeScript compiler of the project and makes one program for the
 * stories files. The program gives the syntax and the types of the components.
 */
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { pathToFileURL } from 'node:url';
import type * as TS from 'typescript';

export type TypeScript = typeof TS;

/** The module object of an import, with or without a default export. */
function unwrap(module: { default?: unknown }): TypeScript {
  return (module.default ?? module) as TypeScript;
}

/** The TypeScript of the project; else the copy that the addon can find. */
export async function loadTypeScript(projectRoot: string): Promise<TypeScript> {
  try {
    const path = createRequire(join(projectRoot, 'package.json')).resolve('typescript');
    return unwrap(await import(pathToFileURL(path).href));
  } catch {
    return unwrap(await import('typescript'));
  }
}

/** The options to use when no tsconfig file is found. */
function defaultOptions(ts: TypeScript): TS.CompilerOptions {
  return {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    experimentalDecorators: true,
  };
}

export interface ProjectConfig {
  options: TS.CompilerOptions;
  /** The `.d.ts` files of the tsconfig, for example `typings.d.ts` with ambient modules. */
  declarationFiles: string[];
}

/** The compiler options of `tsconfig`, made safe for analysis (no output). */
export function projectConfig(ts: TypeScript, tsconfig: string | undefined): ProjectConfig {
  let options = defaultOptions(ts);
  let declarationFiles: string[] = [];
  if (tsconfig && existsSync(tsconfig)) {
    const read = ts.readConfigFile(tsconfig, (path) => ts.sys.readFile(path));
    const parsed = read.error ? undefined : ts.parseJsonConfigFileContent(read.config, ts.sys, dirname(tsconfig));
    options = parsed?.options ?? options;
    declarationFiles = parsed?.fileNames.filter((file) => file.endsWith('.d.ts')) ?? [];
  }
  return {
    options: { ...options, noEmit: true, skipLibCheck: true, allowJs: true, types: options.types ?? [] },
    declarationFiles,
  };
}

/** The first tsconfig file that exists. */
export function findTsconfig(candidates: (string | undefined)[]): string | undefined {
  return candidates.find((path): path is string => !!path && existsSync(path));
}

/** One program for `files`, with the type checker. */
export function createProgram(ts: TypeScript, files: string[], options: TS.CompilerOptions): TS.Program {
  return ts.createProgram({ rootNames: files, options });
}
