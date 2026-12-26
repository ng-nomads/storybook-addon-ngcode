/**
 * Preview side: a global decorator that sends the files of the rendered story to the
 * manager. Hand-written files come from `parameters.ngcode` or `parameters.code`;
 * Angular stories also get HTML and TS made from the component.
 */
import type { DecoratorFunction, Renderer, StoryContext } from 'storybook/internal/types';
import { addons } from 'storybook/preview-api';

import type { CodeFiles, CodePayload } from './constants';
import { EVENTS } from './constants';
import { type AngularRenderResult, projectContent } from './angular/project-content';
import { ngcodeOptions } from './files/hand-files';
import { storyCode } from './files/story-code';

/** The last payload sent per story, replayed when the panel asks after a late mount. */
const sent = new Map<string, CodePayload>();

let listening = false;

/**
 * The preview channel. The request listener is added on first use, not on import,
 * so importing the package (for example for `CodeTabs`) has no side effect.
 */
function previewChannel(): ReturnType<typeof addons.getChannel> {
  const channel = addons.getChannel();
  if (!listening) {
    listening = true;
    channel.on(EVENTS.REQUEST, ({ storyId }: { storyId: string }) => {
      channel.emit(EVENTS.CODE, sent.get(storyId) ?? { storyId, code: null });
    });
  }
  return channel;
}

/**
 * The template the story render returns. Storybook for Angular marks it with
 * `userDefinedTemplate`; the template is read from the undecorated story, so
 * wrapper decorators do not show in the code.
 */
function renderTemplateOf(story: AngularRenderResult, context: StoryContext<Renderer>): string | undefined {
  if (!story?.userDefinedTemplate) return undefined;
  try {
    const raw = context.originalStoryFn(context.args, context) as AngularRenderResult | undefined;
    if (typeof raw?.template === 'string') return raw.template;
  } catch {
    // A render that needs the decorator context: fall back to the decorated result.
  }
  return typeof story.template === 'string' ? story.template : undefined;
}

/**
 * Sends the files of the story on every render, so the panel follows the controls.
 * For an Angular story it also puts `ngcode.content` into the generated template.
 */
export const withCode: DecoratorFunction<Renderer> = (storyFn, context) => {
  const args = context.args as Record<string, unknown>;
  const options = ngcodeOptions(context.parameters);
  const story = projectContent(storyFn() as AngularRenderResult, context.component, options, args);
  const { code, labels } = storyCode({
    parameters: context.parameters,
    args,
    component: context.component,
    renderTemplate: () => renderTemplateOf(story, context),
  });
  const payload: CodePayload = { storyId: context.id, code: code as CodeFiles | null, labels };
  if (code) sent.set(context.id, payload);
  else sent.delete(context.id);
  previewChannel().emit(EVENTS.CODE, payload);
  return story as ReturnType<typeof storyFn>;
};

export const decorators = [withCode];
