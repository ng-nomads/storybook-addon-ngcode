/**
 * Reads one Angular component class from its TypeScript source: identity, inputs,
 * outputs, slots, content queries and public signals. The states are added later.
 */
import { relative } from 'node:path';
import type * as TS from 'typescript';

import type { ManifestComponent } from '../manifest-types';
import { docsOf } from '../typescript/ast-helpers';
import type { TypeTools } from '../typescript/type-text';
import { readInputs } from './api/inputs';
import { readOutputs } from './api/outputs';
import { readQueries } from './api/queries';
import { readSignals } from './api/signals';
import { componentDecorator, readComponentMeta } from './component-meta';
import { classMembers } from './members';
import { manifestSelector, parseSelector, splitSelectors } from './selector';
import { readSlots } from './slots';

/** The component without the Storybook parts (id, title, import path, states). */
export type ComponentApi = Omit<ManifestComponent, 'id' | 'title' | 'importPath' | 'states'>;

/** The result of reading one class: the API, and a note when a part is missing. */
export interface ReadResult {
  api: ComponentApi;
  /** Set when the component was read but a part could not be. */
  note?: string;
}

/** True when the class has `@Component({...})`. */
export function isComponentClass(tools: TypeTools, node: TS.ClassDeclaration): boolean {
  return componentDecorator(tools, node) !== undefined;
}

/** Reads the class. Throws when a required part (the selector) cannot be read. */
export function readComponentClass(tools: TypeTools, node: TS.ClassDeclaration, projectRoot: string): ReadResult {
  const meta = readComponentMeta(tools, componentDecorator(tools, node)!);
  const members = classMembers(tools, node);
  const inputs = readInputs(tools, members, meta.inputs);
  const api: ComponentApi = {
    name: node.name?.text ?? 'default',
    selector: meta.selector,
    selectors: splitSelectors(meta.selector).map((text) => manifestSelector(parseSelector(text))),
    sourceFile: relative(projectRoot, node.getSourceFile().fileName).split('\\').join('/'),
    standalone: meta.standalone,
    exportAs: meta.exportAs,
    ...docsOf(tools.ts, tools.checker, node.name),
    inputs,
    outputs: readOutputs(tools, members, meta.outputs, inputs),
    slots: meta.template === undefined ? [] : readSlots(meta.template),
    queries: readQueries(tools, members),
    signals: readSignals(tools, members),
    fieldSources: {},
  };
  api.fieldSources = componentSources(api, meta.template !== undefined);
  return { api, note: meta.template === undefined ? 'the template is not a literal, so the slots are not read' : undefined };
}

/** The origin of each identity field of the component. */
function componentSources(api: ComponentApi, hasTemplate: boolean): ManifestComponent['fieldSources'] {
  const sources: ManifestComponent['fieldSources'] = {
    name: 'source',
    selector: 'source',
    selectors: 'source',
    sourceFile: 'source',
    standalone: 'source',
    exportAs: 'source',
  };
  if (api.description !== undefined) sources['description'] = 'source';
  if (api.deprecated !== undefined) sources['deprecated'] = 'source';
  if (hasTemplate) sources['slots'] = 'template';
  return sources;
}
