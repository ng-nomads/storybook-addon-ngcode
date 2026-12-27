/**
 * Makes the state of one story: the same HTML and TS as the ngcode panel, made by
 * the same functions (`angularStoryCode`). When a value that the code needs is not
 * a literal, the state is marked `computed` and has no code.
 */
import { angularStoryCode } from '../../angular/angular-files';
import { templateMembers } from '../../angular/template/template-members';
import { handFiles, ngcodeOptions } from '../../files/hand-files';
import type { ComponentApi } from '../component/read-component';
import { panelInfo } from '../component/panel-info';
import { withSources } from '../field-sources';
import type { ManifestState, Origin } from '../manifest-types';
import type { StateInputs } from './state-inputs';

export interface StoryEntry {
  id: string;
  name: string;
  exportName: string;
  description?: string;
}

interface Code {
  html?: string;
  ts?: string;
  scss?: string;
  reason?: string;
}

/** The computed args that the code would use: inputs and fields of the template. */
function usedComputedArgs(api: ComponentApi, inputs: StateInputs, html: string | undefined): string[] {
  const used = new Set(api.inputs.flatMap((input) => [input.name, input.property]));
  for (const field of html ? templateMembers(html).fields : []) used.add(field);
  return inputs.computedArgs.filter((name) => used.has(name));
}

/** Runs the panel generators on the static values. */
function makeCode(api: ComponentApi, inputs: StateInputs): Code {
  const { args, parameters, render } = inputs;
  const options = ngcodeOptions(parameters);
  let needsBrowser = false;
  const renderTemplate = () => {
    if (render?.kind === 'computed') needsBrowser = true;
    return render?.kind === 'template' ? render.text : undefined;
  };
  const hand = handFiles(parameters, args);
  const info = panelInfo(api, options.componentName);
  const { code } = angularStoryCode({ info, args, hand, options, renderTemplate });
  if (needsBrowser) return { reason: 'the render function is not static' };
  const used = usedComputedArgs(api, inputs, code?.html);
  if (used.length) return { reason: `these args are not literals: ${used.join(', ')}` };
  return { ...code };
}

/** The origin of the HTML: written in the story, or made by the generator. */
function htmlOrigin(inputs: StateInputs, html: string | undefined): Origin {
  const hand = handFiles(inputs.parameters, inputs.args)?.html;
  const fromRender = inputs.render?.kind === 'template' && inputs.render.text.trim() === html;
  return hand === html || fromRender ? 'story' : 'generator';
}

/** The state of one story. */
export function buildState(api: ComponentApi, entry: StoryEntry, inputs: StateInputs): ManifestState {
  const code: Code = inputs.reason ? { reason: inputs.reason } : makeCode(api, inputs);
  const hasCode = !!(code.html || code.ts || code.scss);
  const codeStatus = code.reason ? 'computed' : hasCode ? 'ready' : 'none';
  const handTs = !code.reason && handFiles(inputs.parameters, inputs.args)?.ts === code.ts;
  return withSources(
    {
      id: entry.id,
      name: entry.name,
      exportName: entry.exportName,
      description: entry.description,
      args: inputs.args,
      computedArgs: inputs.computedArgs,
      codeStatus: codeStatus as ManifestState['codeStatus'],
      reason: code.reason ?? (hasCode ? undefined : 'the story has no code'),
      html: code.html,
      ts: code.ts,
      scss: code.scss,
    },
    'story',
    { id: 'index', name: 'index', exportName: 'index', codeStatus: 'generator', reason: 'generator', html: htmlOrigin(inputs, code.html), ts: handTs ? 'story' : 'generator' },
  );
}
