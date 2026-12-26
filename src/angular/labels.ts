/**
 * Angular file names as tab labels: `ButtonComponent` gives `button.component.html`,
 * `button.component.ts` and `button.component.scss`.
 */
import type { CodeLabels } from '../constants';

/** The kebab-case file name of a class, without the `Component` suffix. */
export function kebabName(className: string): string {
  const base = className.replace(/Component$/, '') || className;
  return base
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

/** The three Angular file names, or no labels when the class name is not known. */
export function angularLabels(className: string | undefined): CodeLabels | undefined {
  if (!className) return undefined;
  const name = kebabName(className);
  return {
    html: `${name}.component.html`,
    ts: `${name}.component.ts`,
    scss: `${name}.component.scss`,
  };
}
