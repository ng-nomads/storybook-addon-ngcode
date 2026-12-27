import ngcode from '@ng-nomads/storybook-addon-ngcode';
import { definePreview } from '@storybook/angular-vite';

export default definePreview({
  addons: [ngcode({ manifest: { tsconfig: 'tsconfig.json' } })],
  args: { tone: 'info' },
  parameters: { ngcode: { importPath: '@acme/ui' } },
});
