/** Criterion 13: one state per story, with args and the code that the panel shows. */
import { beforeAll, describe, expect, it } from 'vitest';

import type { ManifestComponent, ManifestState } from '../../src/manifest/manifest-types';
import { componentNamed, fixtureRun } from './fixture-manifest';

let table: ManifestComponent;
let badge: ManifestComponent;
const state = (component: ManifestComponent, id: string): ManifestState => component.states.find((item) => item.id === id)!;

beforeAll(async () => {
  const { manifest } = await fixtureRun();
  table = componentNamed(manifest, 'DataTableComponent');
  badge = componentNamed(manifest, 'BadgeComponent');
});

describe('13. states', () => {
  it('has one state per story, with the story id, name and export name', () => {
    expect(table.states.map((item) => [item.id, item.name, item.exportName])).toEqual([
      ['data-table--generated', 'Generated', 'Generated'],
      ['data-table--with-content', 'With Content', 'WithContent'],
      ['data-table--literal-render', 'Literal Render', 'LiteralRender'],
      ['data-table--dynamic-render', 'Dynamic Render', 'DynamicRender'],
      ['data-table--computed-input', 'Computed Input', 'ComputedInput'],
      ['data-table--content-function', 'Content Function', 'ContentFunction'],
    ]);
    expect(state(table, 'data-table--generated').description).toBe('Generated code; `rowClick` is not a literal, but the code does not use it.');
  });

  it('merges the preview, meta and story args, and lists the args that are not literals', () => {
    const generated = state(table, 'data-table--generated');
    expect(generated.args).toEqual({ tone: 'info', rows: [{ id: 1, name: 'Ada' }], size: 20, striped: true, caption: 'People' });
    expect(generated.computedArgs).toEqual(['rowClick']);
    expect(generated.codeStatus).toBe('ready');
  });

  it('gives the generated HTML and TS, with the import path of the meta', () => {
    const generated = state(table, 'data-table--generated');
    expect(generated.html).toContain('<acme-data-table\n  [rows]="[{ id: 1, name: \'Ada\' }]"\n  [size]="20"\n  caption="People"');
    expect(generated.ts).toContain("import { DataTableComponent } from '@acme/table';");
    expect(generated.ts).toContain('export class DataTableExampleComponent {');
  });

  it('uses a const for projected content and a literal render template', () => {
    expect(state(table, 'data-table--with-content').html).toContain('>\n  <acme-card-header>Rows</acme-card-header>\n</acme-data-table>');
    const literal = state(table, 'data-table--literal-render');
    expect(literal.html).toBe('<acme-data-table [rows]="rows" (rowClick)="pick($event)" />');
    expect(literal.ts).toContain("  protected rows = [{ id: 1, name: 'Ada' }];");
  });

  it('marks a state computed when the code needs the browser, and gives no code', () => {
    const reasons = ['dynamic-render', 'computed-input', 'content-function'].map((id) => {
      const item = state(table, `data-table--${id}`);
      expect([item.codeStatus, item.html, item.ts]).toEqual(['computed', undefined, undefined]);
      return item.reason;
    });
    expect(reasons).toEqual(['the render function is not static', 'these args are not literals: rows', 'parameters.ngcode is not a literal']);
    expect(state(table, 'data-table--computed-input').computedArgs).toEqual(['rows', 'rowClick']);
  });

  it('reads CSF Next stories, hand-written SCSS and generate: false', () => {
    expect(state(badge, 'badge--plain').html).toBe('<div acmeBadge text="Hot" tone="info"></div>');
    expect(state(badge, 'badge--warn')).toMatchObject({ html: '<div acmeBadge text="Hot" tone="warn"></div>', scss: ':host { color: red; }' });
    expect(state(badge, 'badge--no-code')).toMatchObject({ codeStatus: 'none', reason: 'the story has no code' });
  });
});
