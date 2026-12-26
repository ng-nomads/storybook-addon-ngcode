import { describe, expect, it } from 'vitest';

import { angularLabels, kebabName } from '../src/angular/labels';

describe('labels', () => {
  it('makes kebab-case names without the Component suffix', () => {
    expect(kebabName('ButtonComponent')).toBe('button');
    expect(kebabName('DataTableComponent')).toBe('data-table');
    expect(kebabName('HTMLViewerComponent')).toBe('html-viewer');
    expect(kebabName('Badge')).toBe('badge');
    expect(kebabName('Component')).toBe('component');
  });

  it('gives Angular file names, or nothing without a name', () => {
    expect(angularLabels('ButtonComponent')).toEqual({
      html: 'button.component.html',
      ts: 'button.component.ts',
      scss: 'button.component.scss',
    });
    expect(angularLabels(undefined)).toBeUndefined();
  });
});
