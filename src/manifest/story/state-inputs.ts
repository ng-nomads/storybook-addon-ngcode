/**
 * Prepares the inputs of one state: the merged args split into literal and
 * computed args, the merged parameters, and the render template.
 */
import { COMPUTED, hasComputed } from '../typescript/literal-value';
import type { Annotations } from './annotations';
import { combineArgs, combineParameters } from './merge';
import type { RenderTemplate } from './render-template';

export interface StateInputs {
  /** The literal args. */
  args: Record<string, unknown>;
  /** The names of the args that are not literals. */
  computedArgs: string[];
  /** The merged parameters; `COMPUTED` parts are not literals. */
  parameters: Record<string, unknown>;
  render?: RenderTemplate;
  /** Set when the code cannot be made without the browser. */
  reason?: string;
}

type Plain = Record<string, any>;

/** The parameters that the ngcode panel reads to make the code. */
function codeParameters(parameters: Plain): Record<string, unknown> {
  return {
    'parameters.ngcode': parameters['ngcode'],
    'parameters.code': parameters['code'],
    'parameters.docs.sampleCode': parameters['docs']?.sampleCode,
    'parameters.docs.source.code': parameters['docs']?.source?.code,
  };
}

/** The first code parameter that is not a literal, or undefined. */
function computedParameter(parameters: Plain): string | undefined {
  const entries = Object.entries(codeParameters(parameters));
  return entries.find(([, value]) => hasComputed(value))?.[0];
}

/** Splits the args into literal values and the names of the computed ones. */
function splitArgs(args: Record<string, unknown>): Pick<StateInputs, 'args' | 'computedArgs'> {
  const literal: Record<string, unknown> = {};
  const computedArgs: string[] = [];
  for (const [name, value] of Object.entries(args)) {
    if (hasComputed(value)) computedArgs.push(name);
    else literal[name] = value;
  }
  return { args: literal, computedArgs };
}

/** The inputs of the state of one story, from the preview, meta and story. */
export function stateInputs(preview: Annotations, meta: Annotations, story: Annotations): StateInputs {
  const render = story.render ?? meta.render ?? preview.render;
  const args = combineArgs(preview.args, meta.args, story.args);
  const parameters = combineParameters(preview.parameters, meta.parameters, story.parameters);
  if (args === COMPUTED) return { args: {}, computedArgs: [], parameters: {}, render, reason: 'the args are not literals' };
  if (parameters === COMPUTED) return { ...splitArgs(args), parameters: {}, render, reason: 'the parameters are not literals' };
  const plain = parameters as Plain;
  const computed = computedParameter(plain);
  const reason = computed ? `${computed} is not a literal` : undefined;
  return { ...splitArgs(args), parameters: plain, render, reason };
}
