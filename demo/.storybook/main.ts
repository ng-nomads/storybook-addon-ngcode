import { defineMain } from '@storybook/angular-vite/node';

export default defineMain({
  stories: ['../src/**/*.stories.ts'],
  addons: ['@ng-nomads/storybook-addon-ngcode'],
  framework: '@storybook/angular-vite',
});
