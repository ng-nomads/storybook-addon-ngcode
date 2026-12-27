/**
 * Turns the static component API into the `ComponentInfo` that the ngcode panel
 * reads from `ɵcmp` at run time. The same generators then give the same code.
 */
import { type ComponentInfo, readableClassName } from '../../angular/component-def';
import type { ComponentApi } from './read-component';
import { compiledSelector, parseSelector, splitSelectors } from './selector';

/** The `ComponentInfo` of the panel, from the static API. */
export function panelInfo(api: ComponentApi, nameOverride?: string): ComponentInfo {
  const first = splitSelectors(api.selector)[0];
  return {
    selector: first === undefined ? null : compiledSelector(parseSelector(first)),
    inputs: api.inputs.map((input) => ({ templateName: input.name, propName: input.property })),
    outputs: api.outputs.map((output) => ({ templateName: output.name, propName: output.property })),
    className: readableClassName(nameOverride ?? api.name),
    projectsContent: api.slots.length > 0,
  };
}
