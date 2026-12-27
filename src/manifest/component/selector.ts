/**
 * Reads a component selector such as `acme-table, table[acmeTable]` and gives
 * each selector in the form that the Angular compiler stores in `ɵcmp.selectors`,
 * so the generated template is the same as in the ngcode panel.
 */
import type { ManifestSelector } from '../manifest-types';

/** The parts of one simple selector. */
export interface SelectorParts {
  text: string;
  element: string;
  attributes: [string, string][];
  classes: string[];
}

/** The Angular flag that starts the class names in a compiled selector. */
const CLASS_FLAG = 8;

/** `[name]`, `[name=value]`, `.class`, `:not(...)` or an element name. */
const TOKEN = /\[\s*([^\]=\s]+)\s*(?:=\s*(?:"([^"]*)"|'([^']*)'|([^\]\s]*)))?\s*\]|\.([\w-]+)|:not\([^)]*\)|([\w-]+)/g;

/** Splits a selector list at the commas that are not inside `[]` or `()`. */
export function splitSelectors(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '[' || char === '(') depth++;
    else if (char === ']' || char === ')') depth--;
    else if (char === ',' && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** The parts of one simple selector. `:not(...)` parts are not kept. */
export function parseSelector(text: string): SelectorParts {
  const parts: SelectorParts = { text, element: '', attributes: [], classes: [] };
  for (const match of text.matchAll(TOKEN)) {
    if (match[1]) parts.attributes.push([match[1], match[2] ?? match[3] ?? match[4] ?? '']);
    else if (match[5]) parts.classes.push(match[5]);
    else if (match[6] && !parts.element) parts.element = match[6];
  }
  return parts;
}

/** The compiled form, for example `['table', 'acmeTable', '']`. */
export function compiledSelector(parts: SelectorParts): unknown[] {
  const attributes = parts.attributes.flatMap(([name, value]) => [name, value]);
  const classes = parts.classes.length ? [CLASS_FLAG, ...parts.classes] : [];
  return [parts.element, ...attributes, ...classes];
}

/** The manifest form of one selector. */
export function manifestSelector(parts: SelectorParts): ManifestSelector {
  return {
    text: parts.text,
    ...(parts.element ? { element: parts.element } : {}),
    attributes: parts.attributes.map(([name, value]) => (value ? `${name}=${value}` : name)),
    classes: parts.classes,
  };
}
