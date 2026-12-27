import { definePreview } from '@storybook/angular-vite';

import { BadgeComponent } from './badge.component';

// CSF Next: the meta and the stories come from calls.
const preview = definePreview({});
const meta = preview.meta({ title: 'Badge', component: BadgeComponent, args: { text: 'Hot' } });

/** The default badge. */
export const Plain = meta.story({});

/** A warning badge with a hand-written SCSS file. */
export const Warn = meta.story({ args: { tone: 'warn' }, parameters: { ngcode: { scss: ':host { color: red; }' } } });

/** No generated code: only hand-written files, and there are none. */
export const NoCode = meta.story({ parameters: { ngcode: { generate: false } } });
