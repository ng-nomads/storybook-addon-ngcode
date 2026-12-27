import ngcode from '@ng-nomads/storybook-addon-ngcode';
import { definePreview } from '@storybook/angular-vite';

// The manifest is not turned on: the addon must behave as in 1.0.x.
export default definePreview({ addons: [ngcode()] });
