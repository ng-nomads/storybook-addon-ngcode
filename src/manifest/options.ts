/**
 * The manifest option: `manifest: true` or `manifest: { ... }`, from the addon
 * options in `main.ts` or from `ngcode({ ... })` in the preview file.
 */

import type { NgCodeManifestOptions } from '../constants';

/**
 * The options of the manifest. `tsconfig` default: `<configDir>/tsconfig.json`,
 * else `tsconfig.json` in the project root.
 */
export type ManifestOptions = NgCodeManifestOptions;

/** `true` turns the manifest on with the default options. Default: off. */
export type ManifestOption = boolean | ManifestOptions;

/** True when the option turns the manifest on. */
export function isManifestOn(option: unknown): boolean {
  return option === true || (!!option && typeof option === 'object');
}

/** The options object of an option that is on, else an empty object. */
export function manifestOptions(option: unknown): ManifestOptions {
  return option && typeof option === 'object' ? (option as ManifestOptions) : {};
}
