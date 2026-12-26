import { describe, expect, it } from 'vitest';

import { readComponent } from '../src/angular/component-def';
import { generateTemplate, writeElement } from '../src/angular/template/template';
import { handlerName, inputBinding, valueLiteral } from '../src/angular/template/template-values';
import { ButtonComponent, CardComponent, IconButtonComponent } from './fixtures/fake-components';

describe('template values', () => {
  it('writes strings as attributes and other values as property bindings', () => {
    expect(inputBinding('label', 'Save "all"')).toBe('label="Save &quot;all&quot;"');
    expect(inputBinding('disabled', true)).toBe('[disabled]="true"');
    expect(inputBinding('count', 3)).toBe('[count]="3"');
    expect(inputBinding('value', null)).toBe('[value]="null"');
    expect(inputBinding('items', ['a', "b'c"])).toBe(`[items]="['a', 'b\\'c']"`);
    expect(inputBinding('cfg', { a: 1, 'b-c': 'x"y' })).toBe(`[cfg]="{ a: 1, 'b-c': 'x&quot;y' }"`);
  });

  it('leaves out undefined and function values', () => {
    expect(inputBinding('label', undefined)).toBeNull();
    expect(inputBinding('onClick', () => 1)).toBeNull();
  });

  it('survives circular values', () => {
    const value: Record<string, unknown> = { a: 1 };
    value['self'] = value;
    expect(valueLiteral(value)).toBe('{ a: 1, self: null }');
  });

  it('names handlers', () => {
    expect(handlerName('clicked')).toBe('onClicked');
    expect(handlerName('item-selected')).toBe('onItemSelected');
    expect(handlerName('valueChange')).toBe('onValueChange');
  });
});

describe('generateTemplate', () => {
  const button = readComponent(ButtonComponent)!;

  it('writes the selector, set inputs and all outputs', () => {
    const html = generateTemplate(button, { label: 'Save', disabled: true, size: undefined, clicked: () => 0 });
    expect(html).toBe('<acme-button label="Save" [disabled]="true" (clicked)="onClicked($event)"></acme-button>');
  });

  it('uses the alias when the arg has either name', () => {
    expect(generateTemplate(button, { variant: 'primary' })).toContain('variant="primary"');
    expect(generateTemplate(button, { kind: 'primary' })).toContain('variant="primary"');
  });

  it('puts attributes on separate lines when the line is long', () => {
    const html = generateTemplate(button, { label: 'A long label for the button', disabled: false, variant: 'secondary' });
    expect(html).toBe(
      [
        '<acme-button',
        '  label="A long label for the button"',
        '  [disabled]="false"',
        '  variant="secondary"',
        '  (clicked)="onClicked($event)"',
        '></acme-button>',
      ].join('\n'),
    );
  });

  it('adds projected content', () => {
    const card = readComponent(CardComponent)!;
    expect(generateTemplate(card, { title: 'Hi' }, '<p>Body</p>')).toBe('<acme-card title="Hi"><p>Body</p></acme-card>');
    expect(generateTemplate(card, {}, '<p>One</p>\n<p>Two</p>')).toBe('<acme-card>\n  <p>One</p>\n  <p>Two</p>\n</acme-card>');
  });

  it('writes attribute selectors and void tags', () => {
    const icon = readComponent(IconButtonComponent)!;
    expect(generateTemplate(icon, { icon: 'star' })).toBe(
      '<button acmeIconButton icon="star" (icon-pressed)="onIconPressed($event)"></button>',
    );
    expect(writeElement('input', ['acmeInput'])).toBe('<input acmeInput />');
  });

  it('gives null when there is no selector', () => {
    expect(generateTemplate({ ...button, selector: null }, {})).toBeNull();
  });
});
