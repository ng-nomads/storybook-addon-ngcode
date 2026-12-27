import type { Meta, StoryObj } from '@storybook/angular-vite';

import { FieldComponent } from './field.component';

const meta: Meta<FieldComponent> = { title: 'Forms/Field', component: FieldComponent };
export default meta;

export const Basic: StoryObj<FieldComponent> = { args: { label: 'Name', value: 3, hint: 'Required' } };
