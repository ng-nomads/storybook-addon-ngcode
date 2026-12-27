/**
 * The main entry: the addon for CSF Next previews, the types and the constants.
 * It has no React code; the tabs are in `@ng-nomads/storybook-addon-ngcode/tabs`.
 */
import { definePreviewAddon } from 'storybook/internal/csf';

import type { NgCodeAddonOptions } from './constants';
import * as previewAnnotations from './preview';

export {
  ADDON_ID,
  CODE_TABS,
  type CodeFile,
  type CodeFiles,
  type CodeLabels,
  type CodeParameter,
  NGCODE_PARAM_KEY,
  type NgCodeAddonOptions,
  type NgCodeManifestOptions,
  type NgCodeOptions,
  type NgCodeParameter,
  PANEL_ID,
  PARAM_KEY,
} from './constants';
export { storyCode, type StoryInput } from './files/story-code';
export type { StoryCode } from './angular/angular-files';

/**
 * The preview annotations for CSF Next projects:
 * `definePreview({ addons: [ngcode()] })` in `.storybook/preview.ts`.
 * The options do not change the preview. The preset reads them from the preview
 * file at build time, for example `ngcode({ manifest: true })`.
 */
export default (_options?: NgCodeAddonOptions) => definePreviewAddon(previewAnnotations);
