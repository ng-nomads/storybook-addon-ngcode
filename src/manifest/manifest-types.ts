/**
 * The types of `manifests/ngcode.json`. `manifest.schema.json` in the package root
 * is the public contract; these types must agree with it.
 */

/** Change this number when a field changes meaning. */
export const MANIFEST_SCHEMA_VERSION = 1;

/**
 * Where a field came from, so that a consumer can rank sources:
 * `source` the TypeScript syntax of the component, `types` the TypeScript type
 * checker, `template` the component template, `story` the CSF file, `preview` the
 * Storybook preview file, `generator` the ngcode code generator, `index` the
 * Storybook story index.
 */
export type Origin = 'source' | 'types' | 'template' | 'story' | 'preview' | 'generator' | 'index';

/** For each field of an object: where its value came from. */
export type FieldSources = Record<string, Origin>;

export type {
  ManifestInput,
  ManifestOutput,
  ManifestQuery,
  ManifestSelector,
  ManifestSignal,
  ManifestSlot,
  TemplateContext,
} from './member-types';
import type {
  ManifestInput,
  ManifestOutput,
  ManifestQuery,
  ManifestSelector,
  ManifestSignal,
  ManifestSlot,
} from './member-types';

export interface ManifestState {
  /** The Storybook story id. */
  id: string;
  name: string;
  exportName: string;
  description?: string;
  /** The literal args after the preview, meta and story args are merged. */
  args: Record<string, unknown>;
  /** The names of the args that are not literals. They are not in `args`. */
  computedArgs: string[];
  /** `ready`: the code is here. `computed`: it needs the browser. `none`: no code. */
  codeStatus: 'ready' | 'computed' | 'none';
  /** Why the code is not here. */
  reason?: string;
  html?: string;
  ts?: string;
  scss?: string;
  fieldSources: FieldSources;
}

export interface ManifestComponent {
  /** The Storybook component id, for example `button`. */
  id: string;
  title: string;
  name: string;
  selector: string;
  selectors: ManifestSelector[];
  /** The import path from `parameters.ngcode.importPath`, when it is set. */
  importPath?: string;
  /** The source file, relative to the project root. */
  sourceFile: string;
  standalone: boolean;
  exportAs: string[];
  description?: string;
  deprecated?: string;
  inputs: ManifestInput[];
  outputs: ManifestOutput[];
  slots: ManifestSlot[];
  queries: ManifestQuery[];
  signals: ManifestSignal[];
  states: ManifestState[];
  fieldSources: FieldSources;
}

export interface ManifestWarning {
  component: string;
  file?: string;
  reason: string;
}

export interface NgCodeManifest {
  schemaVersion: typeof MANIFEST_SCHEMA_VERSION;
  generator: { name: string; version: string };
  components: ManifestComponent[];
  warnings: ManifestWarning[];
}
