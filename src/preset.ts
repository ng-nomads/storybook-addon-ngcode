/**
 * Node side: the Storybook preset. When the manifest option is on, it adds
 * `manifests/ngcode.json` to the build through the `experimental_manifests` hook.
 * When the option is off, it gives back the manifests it got, unchanged.
 * Storybook's own `components` manifest is never changed.
 */
import { logger } from 'storybook/internal/node-logger';

import type { IndexEntry } from './manifest/collect';
import { findPreviewFile, mayEnableManifest } from './manifest/story/preview-file';

/** The preset options that this hook reads. */
interface PresetOptions {
  configDir: string;
  manifest?: unknown;
  manifestEntries?: IndexEntry[];
}

/** True when the manifest cannot be on, so nothing must be loaded or read. */
function isSurelyOff(options: PresetOptions): boolean {
  if (options.manifest === false) return true;
  if (options.manifest !== undefined) return false;
  return !mayEnableManifest(findPreviewFile(options.configDir));
}

/** Adds the `ngcode` manifest; Storybook writes it to `manifests/ngcode.json`. */
export const experimental_manifests = async (
  existing: Record<string, unknown> | undefined,
  options: PresetOptions,
): Promise<Record<string, unknown> | undefined> => {
  const entries = options.manifestEntries ?? [];
  if (!entries.length || isSurelyOff(options)) return existing;
  try {
    const { createManifest } = await import('./manifest/create-manifest');
    const ngcode = await createManifest({
      entries,
      projectRoot: process.cwd(),
      configDir: options.configDir,
      mainOption: options.manifest,
      log: (message) => logger.warn(message),
    });
    return ngcode ? { ...existing, ngcode } : existing;
  } catch (error) {
    logger.warn(`ngcode manifest: not written: ${error instanceof Error ? error.message : String(error)}`);
    return existing;
  }
};
