/** Adds `fieldSources` to a manifest object: one origin for each field that is set. */
import type { FieldSources, Origin } from './manifest-types';

/** The value without the keys that are undefined. */
export function compact<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined)) as T;
}

/**
 * The value with `fieldSources`: every set field gets `origin`, unless
 * `overrides` gives another origin for it.
 */
export function withSources<T extends object>(
  value: T,
  origin: Origin,
  overrides: Partial<Record<keyof T, Origin>> = {},
): T & { fieldSources: FieldSources } {
  const fields = compact(value);
  const sources: FieldSources = {};
  for (const key of Object.keys(fields)) sources[key] = (overrides as FieldSources)[key] ?? origin;
  return { ...fields, fieldSources: sources };
}
