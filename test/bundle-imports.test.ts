/**
 * The addon must load in a Storybook without Angular: no source file and no built
 * bundle may import an Angular package. The main and preview entries must not pull
 * React either, because an Angular or Vue preview does not have it.
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { describe, expect, it } from 'vitest';

/** A static import or export statement, a dynamic import or a require of an Angular package. */
const ANGULAR_IMPORT =
  /^\s*(?:import|export)\b[^'"\n]*(?:from\s*)?['"]@(?:angular|storybook\/angular)|\b(?:import|require)\s*\(\s*['"]@(?:angular|storybook\/angular)/m;

/** All files below `dir` with one of the extensions. */
function filesIn(dir: string, extensions: string[]): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return filesIn(path, extensions);
    return extensions.some((ext) => name.endsWith(ext)) ? [path] : [];
  });
}

describe('no Angular import', () => {
  it('runs these tests without Angular installed', () => {
    const require = createRequire(import.meta.url);
    expect(() => require.resolve('@angular/core')).toThrow();
  });

  it('the check finds real imports and skips strings', () => {
    expect("import { A } from '@angular/core';").toMatch(ANGULAR_IMPORT);
    expect("await import('@storybook/angular')").toMatch(ANGULAR_IMPORT);
    expect(`  "import { Component } from '@angular/core';",`).not.toMatch(ANGULAR_IMPORT);
  });

  it('has no Angular import in the source', () => {
    const files = filesIn(join(__dirname, '../src'), ['.ts']);
    expect(files.length).toBeGreaterThan(5);
    for (const file of files) expect(readFileSync(file, 'utf8'), file).not.toMatch(ANGULAR_IMPORT);
  });

  it('has no Angular import in the built bundle, when it is built', () => {
    for (const file of filesIn(join(__dirname, '../dist'), ['.js'])) {
      expect(readFileSync(file, 'utf8'), file).not.toMatch(ANGULAR_IMPORT);
    }
  });
});

const DIST = join(__dirname, '../dist');
const REACT_IMPORT = /from\s*['"](?:react|react-dom|@storybook\/icons|storybook\/internal\/components)['"]/;

/** The file and every local chunk it imports, followed to the end. */
function withChunks(file: string, seen = new Set<string>()): string[] {
  if (seen.has(file)) return [];
  seen.add(file);
  const text = readFileSync(file, 'utf8');
  for (const match of text.matchAll(/from\s*['"](\.\/[\w.-]+\.js)['"]|^import\s*['"](\.\/[\w.-]+\.js)['"]/gm)) {
    withChunks(join(dirname(file), match[1] ?? match[2]!), seen);
  }
  return [...seen];
}

describe.skipIf(!existsSync(join(DIST, 'index.js')))('no React in the main and preview entries', () => {
  it.each(['index.js', 'preview.js'])('%s', (entry) => {
    const files = withChunks(join(DIST, entry));
    expect(files.length).toBeGreaterThan(1);
    for (const file of files) expect(readFileSync(file, 'utf8'), file).not.toMatch(REACT_IMPORT);
  });

  it('the tabs entry does use React', () => {
    const text = withChunks(join(DIST, 'tabs.js')).map((file) => readFileSync(file, 'utf8')).join('\n');
    expect(text).toMatch(REACT_IMPORT);
  });
});
