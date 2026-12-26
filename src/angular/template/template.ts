/**
 * Makes the HTML of an Angular story from the component definition and the
 * current args, for example
 * `<acme-button label="Save" [disabled]="true" (clicked)="onClicked($event)"></acme-button>`.
 */
import type { Binding, ComponentInfo } from '../component-def';
import { elementOf, isVoidTag } from './selector';
import { inputBinding, outputBinding } from './template-values';

type Args = Record<string, unknown>;

/** Above this length the attributes go on separate lines. */
const MAX_LINE = 80;

/** The arg of an input: by its template name first, then by its property name. */
function argOf(binding: Binding, args: Args): unknown {
  if (binding.templateName in args) return args[binding.templateName];
  return args[binding.propName];
}

/** The input bindings for the args that are set, in the order of the definition. */
export function inputAttributes(inputs: Binding[], args: Args): string[] {
  return inputs
    .map((binding) => inputBinding(binding.templateName, argOf(binding, args)))
    .filter((text): text is string => text !== null);
}

/** An event binding for every output, so the sample shows the full API. */
export function outputAttributes(outputs: Binding[]): string[] {
  return outputs.map((binding) => outputBinding(binding.templateName));
}

/** Puts `text` after `indent` on every line. */
function indentLines(text: string, indent: string): string {
  return text
    .split('\n')
    .map((line) => (line ? indent + line : line))
    .join('\n');
}

/** The opening tag, on one line or with one attribute per line when it is long. */
function openingTag(tag: string, attributes: string[], close: string): { text: string; broken: boolean } {
  const oneLine = `<${[tag, ...attributes].join(' ')}${close}`;
  if (oneLine.length <= MAX_LINE || attributes.length < 2) return { text: oneLine, broken: false };
  return { text: `<${tag}\n${attributes.map((a) => `  ${a}`).join('\n')}\n${close.trim()}`, broken: true };
}

/** Writes one element with its attributes and the projected content. */
export function writeElement(tag: string, attributes: string[], content = ''): string {
  if (isVoidTag(tag)) return openingTag(tag, attributes, ' />').text;
  const open = openingTag(tag, attributes, '>');
  const inner = content.trim();
  if (!inner) return `${open.text}</${tag}>`;
  if (!open.broken && !inner.includes('\n') && open.text.length + inner.length <= MAX_LINE) {
    return `${open.text}${inner}</${tag}>`;
  }
  return `${open.text}\n${indentLines(inner, '  ')}\n</${tag}>`;
}

/** The template for `info` with the current args, or null when it has no selector. */
export function generateTemplate(info: ComponentInfo, args: Args, content = ''): string | null {
  if (!info.selector) return null;
  const element = elementOf(info.selector);
  const attributes = [
    ...element.attributes,
    ...inputAttributes(info.inputs, args),
    ...outputAttributes(info.outputs),
  ];
  return writeElement(element.tag, attributes, content);
}
