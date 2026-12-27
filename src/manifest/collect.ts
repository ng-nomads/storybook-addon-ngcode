/**
 * Collects the components of the stories files: one entry per component class,
 * with the states of all its stories. A component that cannot be read gives a
 * warning; the other components are still collected.
 */
import { resolve } from 'node:path';
import type * as TS from 'typescript';

import { componentClass } from './component/component-class';
import { errorText, newComponent, projectPath } from './component/component-entry';
import { isComponentClass, readComponentClass } from './component/read-component';
import type { ManifestComponent, ManifestState } from './manifest-types';
import type { Annotations } from './story/annotations';
import { buildState } from './story/build-state';
import { readCsf, type CsfFile } from './story/read-csf';
import { stateInputs } from './story/state-inputs';
import type { TypeTools } from './typescript/type-text';
import type { Warnings } from './warnings';

/** The fields of a Storybook index entry that the manifest uses. */
export interface IndexEntry {
  id: string;
  name: string;
  title: string;
  type: string;
  subtype?: string;
  importPath: string;
  exportName?: string;
}

export interface CollectContext {
  tools: TypeTools;
  program: TS.Program;
  projectRoot: string;
  preview: Annotations;
  warnings: Warnings;
}

/** The entries of one stories file, in index order. */
export function groupByFile(entries: IndexEntry[]): Map<string, IndexEntry[]> {
  const groups = new Map<string, IndexEntry[]>();
  for (const entry of entries) groups.set(entry.importPath, [...(groups.get(entry.importPath) ?? []), entry]);
  return groups;
}

/** The state of one entry, or undefined (with a warning) when it fails. */
function stateOf(context: CollectContext, component: ManifestComponent, csf: CsfFile, entry: IndexEntry): ManifestState | undefined {
  const exportName = entry.exportName ?? entry.name;
  const story = csf.story(exportName);
  const inputs = story
    ? stateInputs(context.preview, csf.meta, story)
    : { args: {}, computedArgs: [], parameters: {}, reason: 'the story export is not found in the source' };
  try {
    return buildState(component, { id: entry.id, name: entry.name, exportName, description: story?.description }, inputs);
  } catch (error) {
    context.warnings.add(component.name, component.sourceFile, `story ${entry.id}: ${errorText(context.projectRoot, error)}`);
    return undefined;
  }
}

/** Reads the class of one stories file, once per class. */
function componentOf(
  context: CollectContext,
  found: Map<TS.ClassDeclaration, ManifestComponent | null>,
  node: TS.ClassDeclaration,
  first: IndexEntry,
  csf: CsfFile,
): ManifestComponent | null {
  const known = found.get(node);
  if (known !== undefined) return known;
  const name = node.name?.text ?? 'default';
  try {
    const result = readComponentClass(context.tools, node, context.projectRoot);
    if (result.note) context.warnings.add(name, result.api.sourceFile, result.note);
    found.set(node, newComponent(context.preview, result.api, first, csf));
  } catch (error) {
    context.warnings.add(name, projectPath(context.projectRoot, node.getSourceFile().fileName), errorText(context.projectRoot, error));
    found.set(node, null);
  }
  return found.get(node)!;
}

/** Adds the component and states of one stories file. */
function collectFile(
  context: CollectContext,
  found: Map<TS.ClassDeclaration, ManifestComponent | null>,
  entries: IndexEntry[],
): void {
  const file = context.program.getSourceFile(resolve(context.projectRoot, entries[0]!.importPath));
  if (!file) return;
  const csf = readCsf(context.tools, file);
  const target = componentClass(context.tools, csf.meta.component);
  if (target.kind === 'declaration') {
    context.warnings.add(target.name, projectPath(context.projectRoot, target.file), 'the class is in a compiled .d.ts file; only source files are read');
    return;
  }
  if (target.kind !== 'source' || !isComponentClass(context.tools, target.node)) return;
  const component = componentOf(context, found, target.node, entries[0]!, csf);
  for (const entry of component ? entries : []) {
    const state = stateOf(context, component!, csf, entry);
    if (state) component!.states.push(state);
  }
}

/** All Angular components of the entries, in index order. */
export function collectComponents(context: CollectContext, entries: IndexEntry[]): ManifestComponent[] {
  const found = new Map<TS.ClassDeclaration, ManifestComponent | null>();
  for (const group of groupByFile(entries).values()) collectFile(context, found, group);
  return [...found.values()].filter((component): component is ManifestComponent => component !== null);
}
