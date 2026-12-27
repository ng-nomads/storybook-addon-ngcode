import { type Meta, moduleMetadata, type StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';

import { ListComponent, ListItemDirective } from './list.component';

const ITEMS = [
  { id: 'a', label: 'Apples' },
  { id: 'b', label: 'Bananas' },
  { id: 'c', label: 'Cherries' },
];

const meta: Meta<ListComponent> = {
  title: 'List',
  component: ListComponent,
  decorators: [moduleMetadata({ imports: [ListItemDirective] })],
  args: { items: ITEMS },
};
export default meta;

type Story = StoryObj<ListComponent>;

/** The items, with the default limit. */
export const Default: Story = {};

/** One item selected (`model()` input) and `maxItems` (written `limit` in templates). */
export const Selected: Story = {
  args: { selectedId: 'b', maxItems: 2 },
};

/** No items: the `@Input()` empty text shows. */
export const Empty: Story = {
  args: { items: [], emptyText: 'Nothing here' },
};

/** A mock function for the output. It is not a literal, but the code does not use it. */
export const WithAction: Story = {
  args: { itemClick: fn() },
};

/** A typed item template: `let-item`, `let-index` and `let-selected`. */
export const ItemTemplate: Story = {
  args: { selectedId: 'a' },
  render: (args) => ({
    props: args,
    template: `<acme-list [items]="items" [(selectedId)]="selectedId">
  <ng-template acmeListItem let-item let-index="index" let-selected="selected">
    {{ index + 1 }}. {{ item.label }} @if (selected) { (selected) }
  </ng-template>
</acme-list>`,
  }),
};
