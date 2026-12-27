/**
 * Criterion 13: the HTML and TS of each state are the same text that the ngcode
 * panel shows. The components and stories are compiled with Angular's real JIT
 * pipeline (as in Storybook), the runtime `ɵcmp` is read, and the panel functions
 * run on it. Needs `demo/node_modules`; set NGCODE_REQUIRE_DEMO=1 to fail instead
 * of skip when it is missing.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { beforeAll, describe, expect, it } from 'vitest';

import type { IndexEntry } from '../../src/manifest/collect';
import type { NgCodeManifest } from '../../src/manifest/manifest-types';
import { FIXTURE_ENTRIES, FIXTURE_ROOT, fixtureRun } from './fixture-manifest';
import { compiledPath, expectSameCode, expectSameInfo } from './jit/compare';
import { DEMO_DIR, HAS_ANGULAR, jitCompile } from './jit/jit-compile';
import { type RuntimeFile, runtimeStories } from './jit/runtime-stories';

const REQUIRED = process.env['NGCODE_REQUIRE_DEMO'] === '1';
const DEMO_OUTPUT = join(DEMO_DIR, 'storybook-static');
const HAS_DEMO_BUILD = existsSync(join(DEMO_OUTPUT, 'manifests/ngcode.json'));

describe('the demo workspace for the equivalence tests', () => {
  it.runIf(REQUIRED)('is installed and built', () => {
    expect(HAS_ANGULAR, 'run npm install in demo/').toBe(true);
    expect(HAS_DEMO_BUILD, 'run npm run build-storybook in demo/').toBe(true);
  });
});

describe.skipIf(!HAS_ANGULAR)('the fixture manifest and the panel at run time', () => {
  let manifest: NgCodeManifest;
  let runtime: Record<string, RuntimeFile>;
  const entries = FIXTURE_ENTRIES.filter((entry) => !entry.importPath.includes('/broken/'));

  beforeAll(async () => {
    const work = await jitCompile(FIXTURE_ROOT, ['src', '.storybook'], /broken|main\.ts$/);
    const files = [...new Set(entries.map((entry) => compiledPath(entry.importPath)))];
    runtime = runtimeStories(work, files, '.storybook/preview.js');
    manifest = (await fixtureRun()).manifest!;
  }, 120_000);

  it('gives the same component info as the runtime ɵcmp', () => {
    expect(expectSameInfo(manifest, runtime)).toBe(3);
  });

  it('gives the same HTML, TS and SCSS as the panel for each state that has code', () => {
    expect(expectSameCode(manifest, entries, runtime)).toBe(7);
  });
});

describe.skipIf(!HAS_ANGULAR || !HAS_DEMO_BUILD)('the demo build manifest and the panel at run time', () => {
  let manifest: NgCodeManifest;
  let runtime: Record<string, RuntimeFile>;
  let entries: IndexEntry[];

  beforeAll(async () => {
    manifest = JSON.parse(readFileSync(join(DEMO_OUTPUT, 'manifests/ngcode.json'), 'utf8'));
    const index = JSON.parse(readFileSync(join(DEMO_OUTPUT, 'index.json'), 'utf8')) as { entries: Record<string, IndexEntry> };
    entries = Object.values(index.entries).filter((entry) => entry.type === 'story');
    const work = await jitCompile(DEMO_DIR, ['src', '.storybook']);
    const files = [...new Set(entries.map((entry) => compiledPath(entry.importPath)))];
    runtime = runtimeStories(work, files, '.storybook/preview.js');
  }, 120_000);

  it('gives the same component info as the runtime ɵcmp', () => {
    expect(expectSameInfo(manifest, runtime)).toBe(manifest.components.length);
  });

  it('gives the same HTML, TS and SCSS as the panel for each state that has code', () => {
    const withCode = manifest.components.flatMap((component) => component.states).filter((state) => state.codeStatus !== 'computed');
    expect(withCode.length).toBeGreaterThanOrEqual(10);
    expect(expectSameCode(manifest, entries, runtime)).toBe(withCode.length);
  });
});
