/**
 * Picks the files of one story. An Angular story (its component has `ɵcmp`) gets
 * generated HTML and TS and Angular labels. Every other story gets only the
 * hand-written files, the same as the first addon.
 */
import { angularStoryCode, type StoryCode } from '../angular/angular-files';
import { readComponent } from '../angular/component-def';
import { handFiles, ngcodeOptions } from './hand-files';

export interface StoryInput {
  parameters: Record<string, any>;
  args: Record<string, unknown>;
  /** `context.component`: any value; only an Angular class turns on the extras. */
  component?: unknown;
  /** Gives the template of the story render, when it has one. Called only for Angular. */
  renderTemplate?: () => string | undefined;
}

/** The files and labels to show for one story. */
export function storyCode(input: StoryInput): StoryCode {
  const hand = handFiles(input.parameters, input.args);
  const options = ngcodeOptions(input.parameters);
  const info = readComponent(input.component, options.componentName);
  if (!info) return { code: hand };
  return angularStoryCode({
    info,
    args: input.args,
    hand,
    options,
    renderTemplate: input.renderTemplate,
  });
}
