import type { Meta, StoryObj } from '@storybook/angular-vite';
import { fn } from 'storybook/test';

import { DataTableComponent } from './data-table.component';

const ROWS = [{ id: 1, name: 'Ada' }];
const HEADER = '<acme-card-header>Rows</acme-card-header>';

const meta: Meta<DataTableComponent> = {
  title: 'Data/Table',
  component: DataTableComponent,
  args: { rows: ROWS, size: 20, rowClick: fn() },
  parameters: { ngcode: { importPath: '@acme/table' } },
};
export default meta;

type Story = StoryObj<DataTableComponent>;

/** Generated code; `rowClick` is not a literal, but the code does not use it. */
export const Generated: Story = { args: { striped: true, caption: 'People' } };

/** Projected content from `parameters.ngcode.content`, given by a const. */
export const WithContent: Story = { parameters: { ngcode: { content: HEADER } } };

/** A render with a literal template: the template is the HTML. */
export const LiteralRender: Story = {
  render: (args) => ({ props: args, template: '<acme-data-table [rows]="rows" (rowClick)="pick($event)" />' }),
};

/** A render that builds the template at run time: the code needs the browser. */
export const DynamicRender: Story = {
  render: (args) => ({ props: args, template: `<acme-data-table ${Object.keys(args).join(' ')} />` }),
};

/** An input arg that is not a literal: the code needs the browser. */
export const ComputedInput: Story = { args: { rows: ROWS.map((row) => row) } };

/** A function for `ngcode.content`: the code needs the browser. */
export const ContentFunction: Story = { parameters: { ngcode: { content: (args: any) => `<b>${args.size}</b>` } } };
