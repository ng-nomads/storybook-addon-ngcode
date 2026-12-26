import ngcode from '@ng-nomads/storybook-addon-ngcode';
import { definePreview } from '@storybook/angular-vite';

export default definePreview({
  // CSF Next: the preview part of each addon is listed here.
  addons: [ngcode()],
  parameters: {
    // One import path for the generated TS of every story.
    ngcode: { importPath: '@acme/ui' },
  },
});
