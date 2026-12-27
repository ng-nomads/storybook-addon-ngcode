/** Criteria 7 to 12: the API of each component, read from the fixture source. */
import { beforeAll, describe, expect, it } from 'vitest';

import type { ManifestComponent } from '../../src/manifest/manifest-types';
import { componentNamed, fixtureRun } from './fixture-manifest';

let table: ManifestComponent;
let badge: ManifestComponent;
let field: ManifestComponent;

beforeAll(async () => {
  const { manifest } = await fixtureRun();
  table = componentNamed(manifest, 'DataTableComponent');
  badge = componentNamed(manifest, 'BadgeComponent');
  field = componentNamed(manifest, 'FieldComponent');
});

const byName = <T extends { name: string }>(list: T[], name: string) => list.find((item) => item.name === name)!;

describe('7. identity', () => {
  it('has the class, selectors, import path, standalone, exportAs, description and @deprecated', () => {
    expect(table).toMatchObject({
      name: 'DataTableComponent',
      selector: 'acme-data-table, table[acmeTable]',
      importPath: '@acme/table',
      sourceFile: 'src/table/data-table.component.ts',
      standalone: true,
      exportAs: ['acmeDataTable', 'dataTable'],
      description: 'A table of rows with paging.',
      deprecated: 'Use the grid component.',
    });
    expect(table.selectors[1]).toEqual({ text: 'table[acmeTable]', element: 'table', attributes: ['acmeTable'], classes: [] });
  });

  it('reads an attribute selector and standalone: false', () => {
    expect(badge.selectors).toEqual([{ text: '[acmeBadge]', attributes: ['acmeBadge'], classes: [] }]);
    expect(badge.standalone).toBe(false);
    expect(badge.importPath).toBe('@acme/ui');
  });
});

describe('8. inputs', () => {
  it('lists the inputs in the order of the compiled definition', () => {
    expect(table.inputs.map((input) => input.name)).toEqual(['density', 'rows', 'size', 'page', 'selected', 'caption', 'striped', 'emptyText']);
    expect(field.inputs.map((input) => input.name)).toEqual(['value', 'label', 'hint']);
  });

  it('gives the declaration kind, required, default and type of each form', () => {
    const facts = table.inputs.map(({ name, declaration, api, required, defaultValue, type }) => [name, declaration, api, required, defaultValue, type]);
    expect(facts).toEqual([
      ['density', 'inputs', 'decorator', false, "'normal'", '"compact" | "normal"'],
      ['rows', 'input.required()', 'signal', true, undefined, 'Row[]'],
      ['size', 'input()', 'signal', false, '10', 'unknown'],
      ['page', 'model()', 'model', false, '1', 'number'],
      ['selected', 'model.required()', 'model', true, undefined, 'Row | null'],
      ['caption', '@Input()', 'decorator', false, "'Rows'", 'string'],
      ['striped', '@Input()', 'decorator', false, 'false', 'unknown'],
      ['emptyText', '@Input()', 'decorator', true, undefined, 'string'],
    ]);
  });

  it('gives the property name of an alias, the transform and the type after it', () => {
    expect(byName(table.inputs, 'size')).toMatchObject({ property: 'pageSize', transform: 'numberAttribute', valueType: 'number' });
    expect(byName(table.inputs, 'caption').property).toBe('title');
    expect(byName(table.inputs, 'striped')).toMatchObject({ transform: 'booleanAttribute', valueType: 'boolean', deprecated: 'Use CSS.' });
    expect(byName(table.inputs, 'rows').description).toBe('The rows to show.');
  });
});

describe('9. outputs', () => {
  it('gives the name, type and declaration kind, with the model() change events', () => {
    const facts = table.outputs.map(({ name, property, type, declaration }) => [name, property, type, declaration]);
    expect(facts).toEqual([
      ['refreshed', 'refreshed', 'void', 'outputs'],
      ['pageChange', 'page', 'number', 'model()'],
      ['selectedChange', 'selected', 'Row | null', 'model()'],
      ['rowClick', 'rowClick', 'Row', 'output()'],
      ['sortChange', 'sortChange', 'string', 'outputFromObservable()'],
      ['loaded', 'loaded', 'number', '@Output()'],
      ['removed', 'remove', 'Row', '@Output()'],
    ]);
  });

  it('marks the change event of a model() for two-way binding', () => {
    expect(byName(table.outputs, 'pageChange')).toMatchObject({ fromModel: true, twoWayBinding: 'page' });
    expect(byName(table.outputs, 'rowClick').fromModel).toBeUndefined();
  });
});

describe('10. content projection', () => {
  it('lists every ng-content slot in template order, with the comment before it', () => {
    expect(table.slots.map(({ selector, description }) => [selector, description])).toEqual([
      ['[slot=icon]', 'The icon before the caption.'],
      ['acme-card-header', 'The header row.'],
      ['*', undefined],
    ]);
    expect(badge.slots).toEqual([]);
  });
});

describe('11. template refs and template slots', () => {
  it('gives each content query with the template context type', () => {
    const row = table.queries.find((query) => query.property === 'rowTemplate')!;
    expect(row).toMatchObject({ declaration: 'contentChild.required()', required: true, multiple: false, locator: 'RowTemplateDirective', locatorKind: 'type', read: 'TemplateRef', template: true });
    expect(row.context).toEqual({ type: 'RowContext', properties: [{ name: '$implicit', type: 'Row' }, { name: 'index', type: 'number' }] });
  });

  it('reads signal and decorator queries for a ref name or a directive', () => {
    const facts = table.queries.map(({ property, declaration, locator, locatorKind, multiple, template }) => [property, declaration, locator, locatorKind, multiple, template]);
    expect(facts).toEqual([
      ['rowTemplate', 'contentChild.required()', 'RowTemplateDirective', 'type', false, true],
      ['emptyTemplate', 'contentChild()', "'empty'", 'ref', false, true],
      ['columns', 'contentChildren()', 'ColumnDirective', 'type', true, false],
      ['headerTemplate', '@ContentChild()', "'header'", 'ref', false, true],
      ['footers', '@ContentChildren()', "'footer'", 'ref', true, true],
    ]);
    expect(table.queries[3]!.context?.properties.map((item) => item.name)).toEqual(['$implicit', 'total']);
  });
});

describe('12. signals', () => {
  it('gives the public signal, computed and linkedSignal members, without protected and private ones', () => {
    expect(table.signals.map(({ name, declaration, type, writable }) => [name, declaration, type, writable])).toEqual([
      ['count', 'computed()', 'number', false],
      ['expanded', 'signal()', 'boolean', true],
      ['shownPage', 'linkedSignal()', 'number', true],
    ]);
  });
});
