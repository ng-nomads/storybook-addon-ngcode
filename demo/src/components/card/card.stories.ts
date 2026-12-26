import { argsToTemplate, type Meta, type StoryObj } from '@storybook/angular-vite';

import { CardComponent } from './card.component';

const meta: Meta<CardComponent> = {
  title: 'Card',
  component: CardComponent,
  args: { title: 'Release notes', elevated: true },
};
export default meta;

type Story = StoryObj<CardComponent>;

/** The render returns a template: the panel shows that template. */
export const CustomTemplate: Story = {
  render: (args) => ({
    props: args,
    template: `<acme-card ${argsToTemplate(args)}>
  <p>Version 1.0 adds Angular code.</p>
</acme-card>`,
  }),
};

/** Generated code with projected content from parameters.ngcode.content. */
export const GeneratedWithContent: Story = {
  args: { title: 'Plain card', elevated: false },
  parameters: { ngcode: { content: '<p>The projected body.</p>' } },
};
