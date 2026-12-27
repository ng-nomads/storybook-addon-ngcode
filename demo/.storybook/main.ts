import { defineMain } from '@storybook/angular-vite/node';

export default defineMain({
  stories: ['../src/**/*.stories.ts'],
  // `manifest: true` writes storybook-static/manifests/ngcode.json on `storybook build`.
  addons: [{ name: '@ng-nomads/storybook-addon-ngcode', options: { manifest: true } }],
  framework: '@storybook/angular-vite',
});
