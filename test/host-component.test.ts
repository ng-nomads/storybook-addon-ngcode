import { describe, expect, it } from 'vitest';

import { generateHostComponent, IMPORT_PATH_HINT } from '../src/angular/host-component';
import { templateMembers } from '../src/angular/template/template-members';

describe('templateMembers', () => {
  it('finds methods and simple fields', () => {
    const members = templateMembers(
      '<acme-button [label]="label" [disabled]="busy || locked" (clicked)="clicked($event)" (blur)="leave()">{{ count }}</acme-button>',
    );
    expect(members.methods).toEqual([
      { name: 'clicked', takesEvent: true },
      { name: 'leave', takesEvent: false },
    ]);
    expect(members.fields).toEqual(['label', 'count']);
  });

  it('skips literals and $event', () => {
    expect(templateMembers('<a [x]="true" [y]="null" [z]="$event"></a>').fields).toEqual([]);
  });
});

describe('generateHostComponent', () => {
  it('writes a standalone host with handlers and no fields for inline values', () => {
    const ts = generateHostComponent({
      className: 'ButtonComponent',
      importPath: '@acme/ui',
      template: '<acme-button label="Save" (clicked)="onClicked($event)"></acme-button>',
      args: { label: 'Save' },
    });
    expect(ts).toBe(
      [
        "import { Component } from '@angular/core';",
        "import { ButtonComponent } from '@acme/ui';",
        '',
        '@Component({',
        "  selector: 'app-button-example',",
        '  imports: [ButtonComponent],',
        '  template: `',
        '    <acme-button label="Save" (clicked)="onClicked($event)"></acme-button>',
        '  `,',
        '})',
        'export class ButtonExampleComponent {',
        '  protected onClicked(event: unknown): void {}',
        '}',
        '',
      ].join('\n'),
    );
    expect(ts).not.toContain('standalone');
    expect(ts).not.toContain('NgModule');
  });

  it('adds fields with the arg values when the template reads them', () => {
    const ts = generateHostComponent({
      className: 'CardComponent',
      importPath: '@acme/ui',
      template: '<acme-card [title]="title" [tags]="tags">{{ other }}</acme-card>',
      args: { title: 'Hi', tags: ['a'] },
    });
    expect(ts).toContain("  protected title = 'Hi';");
    expect(ts).toContain("  protected tags = ['a'];");
    expect(ts).toContain('  protected other: unknown;');
  });

  it('asks for the import path when it is not set', () => {
    const ts = generateHostComponent({ className: 'DataTableComponent', template: '<x></x>', args: {} });
    expect(ts).toContain(IMPORT_PATH_HINT);
    expect(ts).toContain("import { DataTableComponent } from './data-table.component';");
    expect(ts).toContain('export class DataTableExampleComponent {}');
  });

  it('escapes backticks and ${ in the template', () => {
    const ts = generateHostComponent({ className: 'XComponent', importPath: 'x', template: '<b>`${a}`</b>', args: {} });
    expect(ts).toContain('<b>\\`\\${a}\\`</b>');
  });
});
