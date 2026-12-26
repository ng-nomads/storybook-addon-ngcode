/**
 * Reads the compiled definition (`ɵcmp`) that the Angular compiler puts on every
 * component class. It is a plain static property, so no Angular package is imported:
 * the addon stays safe to load in a Storybook of any framework.
 */

/** One input or output: the class property and the name used in templates. */
export interface Binding {
  propName: string;
  templateName: string;
}

/** What the addon needs to know about one component. */
export interface ComponentInfo {
  /** The first selector, as Angular stores it, for example `['acme-button']`. */
  selector: unknown[] | null;
  inputs: Binding[];
  outputs: Binding[];
  /** The class name, or undefined when the build changed it. */
  className?: string;
  /** True when the template has `<ng-content>`. */
  projectsContent: boolean;
}

/** The part of `ɵcmp` the addon reads. Angular may add more keys; they are ignored. */
interface CompiledDef {
  selectors?: unknown[][];
  inputs?: Record<string, unknown>;
  outputs?: Record<string, unknown>;
  ngContentSelectors?: unknown[];
  debugInfo?: { className?: string };
}

/** The `ɵcmp` of a component class, or null for anything else. */
export function compiledDefOf(component: unknown): CompiledDef | null {
  if (typeof component !== 'function') return null;
  const def = (component as { ɵcmp?: unknown }).ɵcmp;
  return def && typeof def === 'object' ? (def as CompiledDef) : null;
}

/** True when `component` is an Angular component class. */
export function isAngularComponent(component: unknown): boolean {
  return compiledDefOf(component) !== null;
}

/**
 * The inputs. Angular stores `publicName: propName` or, for signal inputs and
 * inputs with a transform, `publicName: [propName, flags, transform]`.
 */
export function readInputs(inputs: Record<string, unknown> = {}): Binding[] {
  return Object.entries(inputs).map(([templateName, raw]) => {
    const propName = Array.isArray(raw) ? raw[0] : raw;
    return { templateName, propName: typeof propName === 'string' ? propName : templateName };
  });
}

/** The outputs. Angular stores `publicName: propName`. */
export function readOutputs(outputs: Record<string, unknown> = {}): Binding[] {
  return Object.entries(outputs).map(([templateName, raw]) => ({
    templateName,
    propName: typeof raw === 'string' ? raw : templateName,
  }));
}

/** A class name that looks written by a person, not shortened by a minifier. */
export function readableClassName(name: unknown): string | undefined {
  if (typeof name !== 'string') return undefined;
  return /^[A-Z][A-Za-z0-9_$]{3,}$/.test(name) || name.endsWith('Component') ? name : undefined;
}

/** All facts about `component`, or null when it is not an Angular component. */
export function readComponent(component: unknown, nameOverride?: string): ComponentInfo | null {
  const def = compiledDefOf(component);
  if (!def) return null;
  const name = nameOverride ?? def.debugInfo?.className ?? (component as { name?: string }).name;
  return {
    selector: def.selectors?.[0] ?? null,
    inputs: readInputs(def.inputs),
    outputs: readOutputs(def.outputs),
    className: readableClassName(name),
    projectsContent: (def.ngContentSelectors?.length ?? 0) > 0,
  };
}
