/**
 * Merges the preview, meta and story annotations the way Storybook does:
 * parameters are merged deep (plain objects only), args are merged flat.
 */
import { COMPUTED } from '../typescript/literal-value';

type Plain = Record<string, unknown>;

/** True for a plain object (not an array, not `COMPUTED`). */
function isPlain(value: unknown): value is Plain {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

/** Storybook `combineParameters`: later sets win; plain objects are merged deep. */
export function combineParameters(...sets: unknown[]): unknown {
  const defined = sets.filter((set) => set !== undefined);
  if (defined.some((set) => set === COMPUTED)) return COMPUTED;
  const result: Plain = {};
  for (const set of defined.filter(isPlain)) {
    for (const [key, value] of Object.entries(set)) {
      if (value === undefined) continue;
      result[key] = isPlain(value) && isPlain(result[key]) ? combineParameters(result[key], value) : value;
    }
  }
  return result;
}

/** Storybook args: `{ ...preview, ...meta, ...story }`. `COMPUTED` when a set is unknown. */
export function combineArgs(...sets: unknown[]): Plain | typeof COMPUTED {
  if (sets.some((set) => set === COMPUTED || (set !== undefined && !isPlain(set)))) return COMPUTED;
  return Object.assign({}, ...sets.filter(isPlain)) as Plain;
}
