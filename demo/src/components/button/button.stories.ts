import type { Meta, StoryObj } from '@storybook/angular-vite';

import { ButtonComponent } from './button.component';

const meta: Meta<ButtonComponent> = {
  title: 'Button',
  component: ButtonComponent,
  args: { label: 'Save', disabled: false, variant: 'primary' },
};
export default meta;

type Story = StoryObj<ButtonComponent>;

/** No code written: the panel makes the HTML and TS from the component and the args. */
export const Generated: Story = {
  args: { label: 'Save changes', disabled: true },
};

/** The `model()` input `pressed` and the `@Input()` `size`. */
export const Pressed: Story = {
  args: { label: 'Bold', pressed: true, size: 'small' },
};

/** Hand-written files, the same as with storybook-addon-code. */
export const HandWritten: Story = {
  parameters: {
    code: {
      html: '<acme-button label="Save" (clicked)="save()" />',
      ts: `import { Component } from '@angular/core';
import { ButtonComponent } from '@acme/ui';

@Component({
  selector: 'app-save',
  imports: [ButtonComponent],
  templateUrl: './save.component.html',
})
export class SaveComponent {
  protected save(): void {}
}`,
      scss: ':host { display: block; }',
    },
  },
};
