import { argsToTemplate, type Meta, moduleMetadata, type StoryObj } from '@storybook/angular-vite';

import { CardComponent, CardFooterDirective, CardHeaderComponent } from './card.component';

const meta: Meta<CardComponent> = {
  title: 'Card',
  component: CardComponent,
  decorators: [moduleMetadata({ imports: [CardFooterDirective, CardHeaderComponent] })],
  args: { title: 'Release notes', elevated: true },
};
export default meta;

type Story = StoryObj<CardComponent>;

/** The render builds its template from the args at run time: the manifest marks it `computed`. */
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

/** All three slots and the footer template, in a literal template. */
export const SlotsAndFooter: Story = {
  render: (args) => ({
    props: args,
    template: `<acme-card [title]="title" [elevated]="elevated" (closed)="onClosed()">
  <span slot="icon">*</span>
  <acme-card-header>Version 1.1</acme-card-header>
  <p>Slots and a typed footer template.</p>
  <ng-template acmeCardFooter let-title let-close="close">
    <button type="button" (click)="close()">Close {{ title }}</button>
  </ng-template>
</acme-card>`,
  }),
};
