/** Criteria 5, 6 and 14: sources of each field, other frameworks, and read failures. */
import { beforeAll, describe, expect, it } from 'vitest';

import type { NgCodeManifest } from '../../src/manifest/manifest-types';
import { componentNamed, fixtureRun } from './fixture-manifest';

let manifest: NgCodeManifest;
let logs: string[];

beforeAll(async () => {
  ({ manifest, logs } = (await fixtureRun()) as { manifest: NgCodeManifest; logs: string[] });
});

describe('14. field sources', () => {
  it('records where each field of the component and its members came from', () => {
    const table = componentNamed(manifest, 'DataTableComponent');
    expect(table.fieldSources).toMatchObject({ id: 'index', name: 'source', importPath: 'story', slots: 'template' });
    expect(table.inputs[1]!.fieldSources).toMatchObject({ name: 'source', type: 'types', required: 'source' });
    expect(table.slots[0]!.fieldSources).toEqual({ selector: 'template', description: 'template' });
    expect(table.queries[0]!.fieldSources).toMatchObject({ context: 'types', resultType: 'types', locator: 'source' });
  });

  it('records where each field of a state came from', () => {
    const table = componentNamed(manifest, 'DataTableComponent');
    expect(table.states[0]!.fieldSources).toMatchObject({ id: 'index', args: 'story', html: 'generator', ts: 'generator' });
    expect(table.states[2]!.fieldSources).toMatchObject({ html: 'story', ts: 'generator' });
  });

  it('gives a field set with an origin for each field that is set', () => {
    for (const component of manifest.components) {
      for (const item of [...component.inputs, ...component.outputs, ...component.states]) {
        const keys = Object.keys(item).filter((key) => key !== 'fieldSources');
        expect(Object.keys(item.fieldSources).sort()).toEqual(keys.sort());
      }
    }
  });
});

describe('5. stories that are not Angular', () => {
  it('leaves them out with no warning', () => {
    expect(manifest.components.map((component) => component.id)).toEqual(['data-table', 'badge', 'forms-field']);
    expect(logs.join('\n')).not.toContain('React');
  });
});

describe('6. a component that cannot be read', () => {
  it('gives a warning with the component and the reason, and writes the others', () => {
    expect(manifest.warnings.map((warning) => [warning.component, warning.reason.split(',')[0]])).toEqual([
      ['BrokenComponent', 'the selector is not a string literal'],
      ['MissingTemplateComponent', 'ENOENT: no such file or directory'],
    ]);
    expect(logs).toHaveLength(2);
    expect(logs[0]).toBe('ngcode manifest: cannot fully read BrokenComponent (src/broken/broken.component.ts): the selector is not a string literal');
    expect(manifest.warnings[1]!.reason).toBe("ENOENT: no such file or directory, open 'src/broken/missing.component.html'");
  });
});
