import { describe, expect, it } from 'vitest';

import { isAngularComponent, readComponent, readableClassName } from '../src/angular/component-def';
import { elementOf } from '../src/angular/template/selector';
import { ButtonComponent, CardComponent, IconButtonComponent, MinifiedComponent } from './fixtures/fake-components';

describe('readComponent', () => {
  it('reads signal inputs, aliases, plain inputs and outputs', () => {
    const info = readComponent(ButtonComponent)!;
    expect(info.selector).toEqual(['acme-button']);
    expect(info.inputs).toEqual([
      { templateName: 'label', propName: 'label' },
      { templateName: 'disabled', propName: 'disabled' },
      { templateName: 'variant', propName: 'kind' },
      { templateName: 'size', propName: 'size' },
    ]);
    expect(info.outputs).toEqual([{ templateName: 'clicked', propName: 'clicked' }]);
    expect(info.className).toBe('ButtonComponent');
    expect(info.projectsContent).toBe(false);
  });

  it('sees content projection', () => {
    expect(readComponent(CardComponent)!.projectsContent).toBe(true);
  });

  it('uses debugInfo or the override when the class name is minified', () => {
    expect(readComponent(MinifiedComponent)!.className).toBe('BadgeComponent');
    expect(readComponent(MinifiedComponent, 'TagComponent')!.className).toBe('TagComponent');
  });

  it('returns null for anything that is not an Angular component', () => {
    expect(readComponent(undefined)).toBeNull();
    expect(readComponent(() => null)).toBeNull();
    expect(readComponent({ ɵcmp: {} })).toBeNull();
    expect(isAngularComponent(class Plain {})).toBe(false);
    expect(isAngularComponent(ButtonComponent)).toBe(true);
  });

  it('rejects minified class names', () => {
    expect(readableClassName('e')).toBeUndefined();
    expect(readableClassName('Ce')).toBeUndefined();
    expect(readableClassName('Badge')).toBe('Badge');
  });
});

describe('elementOf', () => {
  it('reads tag and attribute selectors', () => {
    expect(elementOf(['acme-button'])).toEqual({ tag: 'acme-button', attributes: [] });
    expect(elementOf(IconButtonComponent.ɵcmp.selectors[0]!)).toEqual({ tag: 'button', attributes: ['acmeIconButton'] });
    expect(elementOf(['', 'acmeTip', 'top'])).toEqual({ tag: 'div', attributes: ['acmeTip="top"'] });
  });

  it('stops at class and :not parts', () => {
    expect(elementOf(['acme-x', 'role', 'tab', 8, 'active'])).toEqual({ tag: 'acme-x', attributes: ['role="tab"'] });
  });
});
