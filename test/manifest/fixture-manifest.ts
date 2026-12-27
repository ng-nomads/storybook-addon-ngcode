/**
 * Runs the manifest on the fixture project in `test/fixtures/manifest`, with the
 * index entries that Storybook would give for its stories files.
 */
import { join, resolve } from 'node:path';

import type { IndexEntry } from '../../src/manifest/collect';
import { createManifest } from '../../src/manifest/create-manifest';
import type { ManifestComponent, NgCodeManifest } from '../../src/manifest/manifest-types';

export const FIXTURE_ROOT = resolve(__dirname, '../fixtures/manifest');

/** One story entry, as in the Storybook index. */
function story(title: string, file: string, exportName: string, name: string): IndexEntry {
  const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return { type: 'story', subtype: 'story', id: `${slug(title)}--${slug(name)}`, title, name, exportName, importPath: file };
}

/** The index entries of the fixture stories. */
export const FIXTURE_ENTRIES: IndexEntry[] = [
  ['Data/Table', './src/table/data-table.stories.ts', ['Generated', 'WithContent', 'LiteralRender', 'DynamicRender', 'ComputedInput', 'ContentFunction']],
  ['Badge', './src/badge/badge.stories.ts', ['Plain', 'Warn', 'NoCode']],
  ['Forms/Field', './src/field/field.stories.ts', ['Basic']],
  ['Broken', './src/broken/broken.stories.ts', ['Default']],
  ['Missing', './src/broken/missing.stories.ts', ['Default']],
  ['React/Button', './src/react/react.stories.ts', ['Primary']],
].flatMap(([title, file, names]) =>
  (names as string[]).map((name) => story(title as string, file as string, name, name.replace(/([a-z])([A-Z])/g, '$1 $2'))),
);

export interface FixtureRun {
  manifest: NgCodeManifest | undefined;
  logs: string[];
}

/** Runs the manifest. `mainOption` undefined means: read the preview file. */
export async function runFixture(mainOption?: unknown, entries = FIXTURE_ENTRIES): Promise<FixtureRun> {
  const logs: string[] = [];
  const manifest = await createManifest({
    entries,
    projectRoot: FIXTURE_ROOT,
    configDir: join(FIXTURE_ROOT, '.storybook'),
    mainOption,
    log: (message) => logs.push(message),
  });
  return { manifest, logs };
}

let cached: Promise<FixtureRun> | undefined;

/** The manifest of the fixture project, made once for all tests. */
export function fixtureRun(): Promise<FixtureRun> {
  cached ??= runFixture();
  return cached;
}

/** The component with the class name `name`. */
export function componentNamed(manifest: NgCodeManifest | undefined, name: string): ManifestComponent {
  const component = manifest?.components.find((item) => item.name === name);
  if (!component) throw new Error(`no component ${name}`);
  return component;
}
