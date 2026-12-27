/**
 * Makes the manifest entry of one component: the Storybook id and title, the
 * import path of the meta, and the API. Also small path and error helpers.
 */
import { relative } from 'node:path';

import { ngcodeOptions } from '../../files/hand-files';
import type { IndexEntry } from '../collect';
import type { ManifestComponent } from '../manifest-types';
import type { Annotations } from '../story/annotations';
import { combineParameters } from '../story/merge';
import type { CsfFile } from '../story/read-csf';
import type { ComponentApi } from './read-component';

/** A path relative to the project root, with `/` separators. */
export function projectPath(projectRoot: string, file: string): string {
  return relative(projectRoot, file).split('\\').join('/');
}

/** The import path of `parameters.ngcode.importPath` at preview and meta level. */
function importPathOf(preview: Annotations, csf: CsfFile): string | undefined {
  const parameters = combineParameters(preview.parameters, csf.meta.parameters);
  const importPath = ngcodeOptions(parameters as Record<string, unknown>).importPath;
  return typeof importPath === 'string' ? importPath : undefined;
}

/** A new component entry with no states yet. */
export function newComponent(preview: Annotations, api: ComponentApi, entry: IndexEntry, csf: CsfFile): ManifestComponent {
  const importPath = importPathOf(preview, csf);
  const { fieldSources, name, selector, selectors, ...rest } = api;
  return {
    id: entry.id.split('--')[0]!,
    title: entry.title,
    name,
    selector,
    selectors,
    ...(importPath ? { importPath } : {}),
    ...rest,
    states: [],
    fieldSources: { id: 'index', title: 'index', ...fieldSources, ...(importPath ? { importPath: 'story' } : {}) },
  };
}

/** The message of an error, with absolute paths made relative to the project root. */
export function errorText(projectRoot: string, error: unknown): string {
  const text = error instanceof Error ? error.message : String(error);
  return text.split(projectRoot + '/').join('');
}
