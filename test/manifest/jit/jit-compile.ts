/**
 * Compiles Angular components and stories the way Storybook for Angular does in
 * JIT mode (TypeScript plus Angular's decorator transform), with the Angular of
 * the demo workspace. Used only when `demo/node_modules` is installed.
 */
import { cpSync, existsSync, mkdtempSync, readdirSync, readFileSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

export const DEMO_DIR = resolve(__dirname, '../../../demo');
export const DEMO_MODULES = join(DEMO_DIR, 'node_modules');
export const HAS_ANGULAR = existsSync(join(DEMO_MODULES, '@angular/compiler-cli/package.json'));

/** Modules that are replaced by small stubs when the stories run in Node. */
const STUBS: Record<string, string> = {
  '@storybook/angular-vite': [
    'export const argsToTemplate = () => "";',
    'export const moduleMetadata = () => (story) => story;',
    'export const definePreview = (config) => ({ ...config, meta: (input) => ({ input, story: (story = {}) => ({ input: story, meta: input }) }) });',
  ].join('\n'),
  'storybook/test': 'export const fn = () => () => undefined;',
  '@ng-nomads/storybook-addon-ngcode': 'export default () => ({});',
};

/** All files below `folder` whose name matches `test`. */
export function filesIn(folder: string, test: RegExp): string[] {
  return readdirSync(folder, { recursive: true, encoding: 'utf8' })
    .filter((name) => test.test(name))
    .map((name) => join(folder, name));
}

/** Writes the stub modules and gives their file URLs. */
function writeStubs(work: string): Record<string, string> {
  const urls: Record<string, string> = {};
  Object.entries(STUBS).forEach(([name, code], index) => {
    const file = join(work, `stub-${index}.mjs`);
    writeFileSync(file, code);
    urls[name] = pathToFileURL(file).href;
  });
  return urls;
}

/** Points stubbed imports to the stubs and adds `.js` to relative imports. */
function fixImports(code: string, stubs: Record<string, string>): string {
  let fixed = code.replace(/from '(\.{1,2}\/[^']+?)(?<!\.js)'/g, "from '$1.js'");
  for (const [name, url] of Object.entries(stubs)) fixed = fixed.split(`from '${name}'`).join(`from '${url}'`);
  return fixed;
}

/** Copies the folders of the project into `work/src`, without the skipped paths. */
function copyProject(work: string, projectRoot: string, folders: string[], skip: RegExp): void {
  for (const folder of folders) {
    cpSync(join(projectRoot, folder), join(work, 'src', folder), { recursive: true, filter: (path) => !skip.test(path) });
  }
}

/**
 * Compiles the `.ts` files of `folders` (relative to `projectRoot`) to ES modules
 * in `<work>/out`. Gives the new work folder.
 */
export async function jitCompile(projectRoot: string, folders: string[], skip = /main\.ts$/): Promise<string> {
  const work = mkdtempSync(join(tmpdir(), 'ngcode-jit-'));
  copyProject(work, projectRoot, folders, skip);
  symlinkSync(DEMO_MODULES, join(work, 'node_modules'), 'dir');
  cpSync(join(__dirname, 'runtime-runner.mjs'), join(work, 'runtime-runner.mjs'));
  const demoRequire = createRequire(join(DEMO_MODULES, 'package.json'));
  const ts = demoRequire('typescript') as typeof import('typescript');
  const tooling = await import(pathToFileURL(demoRequire.resolve('@angular/compiler-cli/private/tooling')).href);
  const files = filesIn(join(work, 'src'), /\.ts$/).filter((file) => !file.endsWith('.d.ts'));
  const options = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ES2022,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    experimentalDecorators: true,
    useDefineForClassFields: false,
    skipLibCheck: true,
    rootDir: join(work, 'src'),
    outDir: join(work, 'out'),
    types: [],
  };
  const program = ts.createProgram(files, options);
  program.emit(undefined, undefined, undefined, false, { before: [tooling.constructorParametersDownlevelTransform(program)] });
  const stubs = writeStubs(work);
  for (const file of filesIn(join(work, 'out'), /\.js$/)) writeFileSync(file, fixImports(readFileSync(file, 'utf8'), stubs));
  writeFileSync(join(work, 'out/package.json'), '{ "type": "module" }');
  cpSync(join(work, 'src'), join(work, 'out'), { recursive: true, filter: (path) => !path.endsWith('.ts') });
  return work;
}
