/**
 * Runs the JIT-compiled stories in a child Node process and gives what the ngcode
 * panel sees at run time: the component (with its real `ɵcmp`), the merged args
 * and parameters, and the render template of each story.
 */
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

import { DEMO_MODULES } from './jit-compile';

const FUNCTION = '__function__';

export interface RuntimeStory {
  args: Record<string, unknown>;
  parameters: Record<string, unknown>;
  template?: string;
}

export interface RuntimeFile {
  /** A class with the runtime `ɵcmp` facts, or null when the meta has no Angular component. */
  component: (new () => unknown) | null;
  stories: Record<string, RuntimeStory>;
}

/** Turns the function markers back into functions. */
function revive(value: unknown): unknown {
  if (value === FUNCTION) return () => undefined;
  if (Array.isArray(value)) return value.map(revive);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, revive(item)]));
  }
  return value;
}

/** A class with the given name and a static `ɵcmp`. */
function componentClass(facts: { name: string; def: unknown } | null): (new () => unknown) | null {
  if (!facts) return null;
  const component = class {};
  Object.defineProperty(component, 'name', { value: facts.name });
  Object.defineProperty(component, 'ɵcmp', { value: facts.def });
  return component;
}

/** The runtime facts of each stories file (paths relative to `out`). */
export function runtimeStories(work: string, storiesFiles: string[], previewFile?: string): Record<string, RuntimeFile> {
  const previewApi = pathToFileURL(join(DEMO_MODULES, 'storybook/dist/preview-api/index.js')).href;
  const runner = join(work, 'runtime-runner.mjs');
  const args = [runner, join(work, 'out'), previewFile ? join(work, 'out', previewFile) : '', previewApi, JSON.stringify(storiesFiles)];
  const text = execFileSync(process.execPath, args, { cwd: work, encoding: 'utf8', maxBuffer: 1 << 26 });
  const raw = JSON.parse(text) as Record<string, { component: { name: string; def: unknown } | null; stories: Record<string, RuntimeStory> }>;
  return Object.fromEntries(
    Object.entries(raw).map(([file, facts]) => [
      file,
      { component: componentClass(facts.component), stories: revive(facts.stories) as Record<string, RuntimeStory> },
    ]),
  );
}
