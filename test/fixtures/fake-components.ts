/**
 * Fake component classes with the same `ɵcmp` shape the Angular compiler makes,
 * so the tests run without Angular.
 */

/** A button: a signal input with a transform, a plain input, an alias and an output. */
export class ButtonComponent {
  static ɵcmp = {
    selectors: [['acme-button']],
    inputs: {
      label: ['label', 1, null],
      disabled: ['disabled', 1, (value: unknown) => !!value],
      variant: ['kind', 1, null],
      size: 'size',
    },
    outputs: { clicked: 'clicked' },
    ngContentSelectors: [],
  };
}

/** A card that projects content. */
export class CardComponent {
  static ɵcmp = {
    selectors: [['acme-card']],
    inputs: { title: ['title', 1, null] },
    outputs: {},
    ngContentSelectors: ['*'],
  };
}

/** A directive-like component on a native button: `button[acmeIconButton]`. */
export class IconButtonComponent {
  static ɵcmp = {
    selectors: [['button', 'acmeIconButton', ''], ['a', 'acmeIconButton', '']],
    inputs: { icon: 'icon' },
    outputs: { 'icon-pressed': 'iconPressed' },
  };
}

/** A component whose class name was shortened by a minifier. */
export const MinifiedComponent = { e: class {} }.e;
(MinifiedComponent as unknown as { ɵcmp: object }).ɵcmp = {
  selectors: [['acme-min']],
  inputs: {},
  outputs: {},
  debugInfo: { className: 'BadgeComponent' },
};
