/**
 * Turns a compiled Angular selector into the element to write in a template.
 * Angular stores `acme-button` as `['acme-button']` and `button[acmeButton]`
 * as `['button', 'acmeButton', '']`. A number starts the class and `:not` parts.
 */

/** The tag and the fixed attributes a template needs to match the selector. */
export interface ElementShape {
  tag: string;
  attributes: string[];
}

/** HTML elements that have no closing tag. */
const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'source', 'track', 'wbr',
]);

/** True when `tag` must not get a closing tag. */
export function isVoidTag(tag: string): boolean {
  return VOID_TAGS.has(tag.toLowerCase());
}

/** One `name` or `name="value"` attribute. */
function attributeText(name: string, value: unknown): string {
  return typeof value === 'string' && value ? `${name}="${value}"` : name;
}

/** The element for `selector`; a selector with only attributes becomes a `div`. */
export function elementOf(selector: unknown[]): ElementShape {
  const tag = typeof selector[0] === 'string' && selector[0] ? selector[0] : 'div';
  const attributes: string[] = [];
  for (let i = 1; i < selector.length; i += 2) {
    const name = selector[i];
    if (typeof name !== 'string') break;
    attributes.push(attributeText(name, selector[i + 1]));
  }
  return { tag, attributes };
}
