/** The member types of a manifest component: inputs, outputs, slots, queries and signals. */
import type { FieldSources } from './manifest-types';

export interface ManifestSelector {
  /** The selector as written, for example `table[acmeTable]`. */
  text: string;
  /** The element name; missing for an attribute selector. */
  element?: string;
  /** The attributes, `name` or `name=value`. */
  attributes: string[];
  classes: string[];
}

export interface ManifestInput {
  /** The public name in templates (the alias when there is one). */
  name: string;
  property: string;
  /** The type that the input accepts (with a transform: the transform parameter type). */
  type?: string;
  /** With a transform: the type of the value after the transform. */
  valueType?: string;
  required: boolean;
  /** The default as source text, or `computed` when it is not a literal. */
  defaultValue?: string;
  /** The same values as the mcpify model. */
  api: 'signal' | 'model' | 'decorator';
  declaration: 'input()' | 'input.required()' | 'model()' | 'model.required()' | '@Input()' | 'inputs';
  transform?: string;
  description?: string;
  deprecated?: string;
  fieldSources: FieldSources;
}

export interface ManifestOutput {
  name: string;
  property: string;
  /** The type of the emitted value. */
  type?: string;
  declaration: 'output()' | 'outputFromObservable()' | '@Output()' | 'model()' | 'outputs';
  /** True for the change event of a `model()` input. */
  fromModel?: boolean;
  /** For a `model()` change event: the name to use in `[(name)]`. */
  twoWayBinding?: string;
  description?: string;
  deprecated?: string;
  fieldSources: FieldSources;
}

export interface ManifestSlot {
  /** `*` for the default slot. */
  selector: string;
  description?: string;
  fieldSources: FieldSources;
}

export interface TemplateContext {
  /** The context type, for example `RowContext`. */
  type: string;
  /** Its properties; `$implicit` is the value of `let-name`. */
  properties: { name: string; type: string }[];
}

export interface ManifestQuery {
  property: string;
  declaration: 'contentChild()' | 'contentChild.required()' | 'contentChildren()' | '@ContentChild()' | '@ContentChildren()';
  multiple: boolean;
  required: boolean;
  /** The first argument as written: a class name or a quoted template ref name. */
  locator: string;
  locatorKind: 'type' | 'ref';
  /** The `read` option, when set. */
  read?: string;
  /** True when the query gives a `TemplateRef`. */
  template: boolean;
  /** The type of one result. */
  resultType?: string;
  context?: TemplateContext;
  description?: string;
  fieldSources: FieldSources;
}

export interface ManifestSignal {
  name: string;
  declaration: 'signal()' | 'computed()' | 'linkedSignal()';
  /** The type of the value. */
  type?: string;
  writable: boolean;
  description?: string;
  fieldSources: FieldSources;
}
