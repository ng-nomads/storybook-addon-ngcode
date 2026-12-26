/**
 * The main entry: the addon for CSF Next previews, the types and the constants.
 * It has no React code; the tabs are in `@ng-nomads/storybook-addon-ngcode/tabs`.
 */
import { definePreviewAddon } from 'storybook/internal/csf';

import * as previewAnnotations from './preview';

export {
  ADDON_ID,
  CODE_TABS,
  type CodeFile,
  type CodeFiles,
  type CodeLabels,
  type CodeParameter,
  NGCODE_PARAM_KEY,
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
 */
export default () => definePreviewAddon(previewAnnotations);
