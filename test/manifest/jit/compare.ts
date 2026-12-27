/**
 * Compares the manifest with what the ngcode panel shows at run time: the
 * `ComponentInfo` read from the real `ɵcmp`, and the code of `storyCode()` for
 * each story, byte for byte.
 */
import { expect } from 'vitest';

import { readComponent } from '../../../src/angular/component-def';
import { storyCode } from '../../../src/files/story-code';
import type { IndexEntry } from '../../../src/manifest/collect';
import { panelInfo } from '../../../src/manifest/component/panel-info';
import type { ManifestComponent, ManifestState, NgCodeManifest } from '../../../src/manifest/manifest-types';
import type { RuntimeFile } from './runtime-stories';

/** The compiled path of a stories file: `./src/a.stories.ts` gives `src/a.stories.js`. */
export function compiledPath(importPath: string): string {
  return importPath.replace(/^\.\//, '').replace(/\.ts$/, '.js');
}

/** The runtime file whose component has the class name of `component`. */
function runtimeFileOf(runtime: Record<string, RuntimeFile>, component: ManifestComponent): RuntimeFile {
  const file = Object.values(runtime).find((item) => item.component?.name === component.name);
  if (!file) throw new Error(`no runtime component ${component.name}`);
  return file;
}

/** The panel code of one state at run time. */
function panelCode(runtime: Record<string, RuntimeFile>, entry: IndexEntry, component: ManifestComponent) {
  const file = runtime[compiledPath(entry.importPath)]!;
  const story = file.stories[entry.exportName ?? entry.name]!;
  return storyCode({
    parameters: story.parameters,
    args: story.args,
    component: runtimeFileOf(runtime, component).component,
    renderTemplate: () => story.template,
  }).code;
}

/** Checks that the static `ComponentInfo` equals the one read from the runtime `ɵcmp`. */
export function expectSameInfo(manifest: NgCodeManifest, runtime: Record<string, RuntimeFile>): number {
  for (const component of manifest.components) {
    const fromRuntime = readComponent(runtimeFileOf(runtime, component).component);
    expect(panelInfo(component), component.name).toEqual(fromRuntime);
  }
  return manifest.components.length;
}

/** Checks each `ready` and `none` state against the panel code. Gives the number of states checked. */
export function expectSameCode(
  manifest: NgCodeManifest,
  entries: IndexEntry[],
  runtime: Record<string, RuntimeFile>,
): number {
  let checked = 0;
  for (const component of manifest.components) {
    for (const state of component.states) {
      if (state.codeStatus === 'computed') continue;
      const entry = entries.find((item) => item.id === state.id)!;
      const code = panelCode(runtime, entry, component);
      expect(pick(state), state.id).toEqual(code ? pick(code) : {});
      checked++;
    }
  }
  return checked;
}

/** The files of a state or of the panel code, without the keys that are not set. */
function pick(code: Pick<ManifestState, 'html' | 'ts' | 'scss'>): Record<string, string> {
  return Object.fromEntries(Object.entries({ html: code.html, ts: code.ts, scss: code.scss }).filter(([, text]) => !!text)) as Record<string, string>;
}
