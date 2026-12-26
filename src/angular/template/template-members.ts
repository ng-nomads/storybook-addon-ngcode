/**
 * Finds the class members a template needs: methods called from event bindings,
 * and fields read by property bindings and interpolations. Only simple names are
 * found; a complex expression is left for the author.
 */

/** One method the template calls, and whether it gets `$event`. */
export interface TemplateMethod {
  name: string;
  takesEvent: boolean;
}

export interface TemplateMembers {
  methods: TemplateMethod[];
  fields: string[];
}

const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
const NOT_FIELDS = new Set(['true', 'false', 'null', 'undefined', 'this', '$event', '$any']);

/** `(event)="name(...)"` and `on-event="name(...)"` event bindings. */
const EVENT_BINDING = /(?:\(\s*[\w.:@-]+\s*\)|\bon-[\w.-]+)\s*=\s*"\s*([A-Za-z_$][\w$]*)\s*\(([^"]*)\)/g;
/** `[prop]="expr"` and `[(prop)]="expr"` property bindings. */
const PROPERTY_BINDING = /\[\(?\s*[\w.@-]+\s*\)?\]\s*=\s*"([^"]*)"/g;
/** `{{ expr }}` interpolations. */
const INTERPOLATION = /\{\{([\s\S]*?)\}\}/g;

/** The methods called from event bindings, each once, in template order. */
export function templateMethods(template: string): TemplateMethod[] {
  const methods = new Map<string, TemplateMethod>();
  for (const match of template.matchAll(EVENT_BINDING)) {
    const name = match[1]!;
    const takesEvent = (match[2] ?? '').includes('$event') || !!methods.get(name)?.takesEvent;
    methods.set(name, { name, takesEvent });
  }
  return [...methods.values()];
}

/** The simple names read by property bindings and interpolations, each once. */
export function templateFields(template: string, methodNames: string[] = []): string[] {
  const expressions = [
    ...[...template.matchAll(PROPERTY_BINDING)].map((match) => match[1]!),
    ...[...template.matchAll(INTERPOLATION)].map((match) => match[1]!),
  ];
  const names = expressions.map((text) => text.trim()).filter((text) => IDENTIFIER.test(text));
  const skip = new Set([...NOT_FIELDS, ...methodNames]);
  return [...new Set(names)].filter((name) => !skip.has(name));
}

/** The methods and fields a host class needs for `template`. */
export function templateMembers(template: string): TemplateMembers {
  const methods = templateMethods(template);
  return { methods, fields: templateFields(template, methods.map((method) => method.name)) };
}
