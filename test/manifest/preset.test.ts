/**
 * Criteria 1, 2 and 4: the manifest is off by default and then changes nothing;
 * one option turns it on (main.ts or the preview file); Storybook's own
 * `components` manifest is never changed.
 */
import { join } from 'node:path';

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import ngcode from '../../src/index';
import { FIXTURE_ENTRIES, FIXTURE_ROOT } from './fixture-manifest';

const logger = vi.hoisted(() => ({ warn: vi.fn(), info: vi.fn() }));
vi.mock('storybook/internal/node-logger', () => ({ logger }));
const create = vi.hoisted(() => ({ calls: 0 }));
vi.mock('../../src/manifest/create-manifest', async (original) => {
  const real = await original<typeof import('../../src/manifest/create-manifest')>();
  return { ...real, createManifest: (input: Parameters<typeof real.createManifest>[0]) => (create.calls++, real.createManifest(input)) };
});

const { experimental_manifests } = await import('../../src/preset');

const ON_CONFIG = join(FIXTURE_ROOT, '.storybook');
const OFF_CONFIG = join(FIXTURE_ROOT, 'off-config');
const components = { v: 1, components: { button: { id: 'button', name: 'ButtonComponent' } } };

beforeEach(() => {
  vi.spyOn(process, 'cwd').mockReturnValue(FIXTURE_ROOT);
  create.calls = 0;
  logger.warn.mockClear();
});
afterEach(() => vi.restoreAllMocks());

const run = (configDir: string, manifest?: unknown, entries = FIXTURE_ENTRIES) =>
  experimental_manifests({ components }, { configDir, manifest, manifestEntries: entries });

describe('1. off by default', () => {
  it('gives back the same manifests, reads no source and logs nothing', async () => {
    const existing = { components };
    expect(await experimental_manifests(existing, { configDir: OFF_CONFIG, manifestEntries: FIXTURE_ENTRIES })).toBe(existing);
    expect(create.calls).toBe(0);
    expect(logger.warn).not.toHaveBeenCalled();
  });

  it('stays off with manifest: false, even when the preview turns it on', async () => {
    expect(await run(ON_CONFIG, false)).toEqual({ components });
    expect(create.calls).toBe(0);
  });

  it('does nothing when there are no entries (the status check of Storybook)', async () => {
    expect(await run(ON_CONFIG, true, [])).toEqual({ components });
    expect(create.calls).toBe(0);
  });

  it('gives the same preview annotations with and without options', () => {
    expect(ngcode({ manifest: true })).toEqual(ngcode());
  });
});

describe('2. one option turns it on', () => {
  it('turns on with manifest: true in the main.ts addon options', async () => {
    const result = (await run(OFF_CONFIG, true)) as Record<string, any>;
    expect(result['ngcode'].schemaVersion).toBe(1);
    expect(result['ngcode'].components.length).toBe(3);
  });

  it('turns on with an options object', async () => {
    const result = (await run(OFF_CONFIG, { tsconfig: 'tsconfig.json' })) as Record<string, any>;
    expect(result['ngcode'].components[0].inputs[1].type).toBe('Row[]');
  });

  it('turns on with ngcode({ manifest }) in definePreview', async () => {
    const result = (await run(ON_CONFIG)) as Record<string, any>;
    expect(Object.keys(result)).toEqual(['components', 'ngcode']);
  });
});

describe('4. Storybook manifests stay as they are', () => {
  it('keeps the components manifest the same object, next to ngcode', async () => {
    const result = (await run(ON_CONFIG, true)) as Record<string, any>;
    expect(result['components']).toBe(components);
    expect(result['components']).toEqual({ v: 1, components: { button: { id: 'button', name: 'ButtonComponent' } } });
  });

  it('does not add a components manifest when Storybook gives none', async () => {
    const result = (await experimental_manifests(undefined, { configDir: ON_CONFIG, manifestEntries: FIXTURE_ENTRIES })) as Record<string, unknown>;
    expect(Object.keys(result)).toEqual(['ngcode']);
  });
});
