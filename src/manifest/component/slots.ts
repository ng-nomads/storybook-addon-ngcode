/**
 * Finds the `<ng-content>` slots of a template, in template order. An HTML
 * comment just before a slot is its description:
 * `<!-- The icon. --><ng-content select="[slot=icon]" />`.
 */
import { withSources } from '../field-sources';
import type { ManifestSlot } from '../manifest-types';

/** An HTML comment, or an `ng-content` element and its attributes. */
const TOKEN = /<!--([\s\S]*?)-->|<ng-content\b([^>]*?)\/?>/g;
/** The `select` attribute, in double or single quotes. */
const SELECT = /\bselect\s*=\s*(?:"([^"]*)"|'([^']*)')/;

interface Comment {
  text: string;
  end: number;
}

/** The selector of one slot: the `select` value, or `*` for the default slot. */
function slotSelector(attributes: string): string {
  const match = SELECT.exec(attributes);
  return (match?.[1] ?? match?.[2] ?? '').trim() || '*';
}

/** The comment text when only white space is between the comment and `at`. */
function descriptionBefore(template: string, comment: Comment | undefined, at: number): string | undefined {
  if (!comment || template.slice(comment.end, at).trim()) return undefined;
  return comment.text.trim() || undefined;
}

/** The slots of `template`; each selector is listed once. */
export function readSlots(template: string): ManifestSlot[] {
  const slots = new Map<string, ManifestSlot>();
  let comment: Comment | undefined;
  for (const match of template.matchAll(TOKEN)) {
    const end = match.index + match[0].length;
    if (match[1] !== undefined) {
      comment = { text: match[1], end };
      continue;
    }
    const selector = slotSelector(match[2] ?? '');
    const description = descriptionBefore(template, comment, match.index);
    if (!slots.has(selector)) slots.set(selector, withSources({ selector, description }, 'template'));
  }
  return [...slots.values()];
}
