/**
 * Writes story arg values as Angular template bindings: strings as plain
 * attributes, other values as property bindings, outputs as event bindings.
 */

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;

/** Escapes a double quote, so the text can sit inside `attr="..."`. */
function escapeAttribute(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

/** A string as a single-quoted template literal. */
function stringLiteral(text: string): string {
  return `'${text.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

/** An object key, quoted only when it must be. */
function keyLiteral(key: string): string {
  return IDENTIFIER.test(key) ? key : stringLiteral(key);
}

/** An array or plain object as a template expression. */
function objectLiteral(value: object, seen: Set<object>): string {
  if (seen.has(value)) return 'null';
  seen.add(value);
  const text = Array.isArray(value)
    ? `[${value.map((item) => valueLiteral(item, seen)).join(', ')}]`
    : objectEntries(value as Record<string, unknown>, seen);
  seen.delete(value);
  return text;
}

/** The `{ key: value }` form of a plain object. */
function objectEntries(value: Record<string, unknown>, seen: Set<object>): string {
  const entries = Object.entries(value)
    .filter(([, item]) => item !== undefined && typeof item !== 'function')
    .map(([key, item]) => `${keyLiteral(key)}: ${valueLiteral(item, seen)}`);
  return entries.length ? `{ ${entries.join(', ')} }` : '{}';
}

/** Any arg value as an Angular template expression. */
export function valueLiteral(value: unknown, seen = new Set<object>()): string {
  if (typeof value === 'string') return stringLiteral(value);
  if (value === null || value === undefined) return String(value);
  if (value instanceof Date) return stringLiteral(value.toISOString());
  if (typeof value === 'object') return objectLiteral(value, seen);
  return String(value);
}

/** The binding of one input, or null when the value must be left out. */
export function inputBinding(name: string, value: unknown): string | null {
  if (value === undefined || typeof value === 'function') return null;
  if (typeof value === 'string') return `${name}="${escapeAttribute(value)}"`;
  return `[${name}]="${escapeAttribute(valueLiteral(value))}"`;
}

/** The handler name for an output: `clicked` gives `onClicked`, `item-selected` gives `onItemSelected`. */
export function handlerName(outputName: string): string {
  const words = outputName.split(/[^A-Za-z0-9]+/).filter(Boolean);
  return `on${words.map((word) => word[0]!.toUpperCase() + word.slice(1)).join('')}`;
}

/** The event binding of one output, for example `(clicked)="onClicked($event)"`. */
export function outputBinding(name: string): string {
  return `(${name})="${handlerName(name)}($event)"`;
}
