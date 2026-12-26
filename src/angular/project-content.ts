/**
 * Puts `ngcode.content` into the template that Storybook made for an Angular story,
 * so the projected content shows on the screen as well as in the code.
 * A template written by the author is never changed.
 */
import type { NgCodeOptions } from '../constants';
import { contentOf } from './angular-files';
import { readComponent } from './component-def';
import { elementOf } from './template/selector';

/** The parts of a Storybook for Angular story result that this reads and changes. */
export interface AngularRenderResult {
  template?: unknown;
  userDefinedTemplate?: boolean;
}

/** Puts `content` before the last closing tag of `tag`, or gives null when there is none. */
export function insertContent(template: string, tag: string, content: string): string | null {
  const closing = `</${tag}>`;
  const at = template.lastIndexOf(closing);
  if (at < 0) return null;
  return template.slice(0, at) + content + template.slice(at);
}

/** The story result with the projected content in its generated template. */
export function projectContent<T extends AngularRenderResult>(
  story: T,
  component: unknown,
  options: NgCodeOptions,
  args: Record<string, unknown>,
): T {
  if (!story || story.userDefinedTemplate || typeof story.template !== 'string') return story;
  const content = contentOf(options, args);
  const info = content.trim() ? readComponent(component) : null;
  if (!info?.selector) return story;
  const template = insertContent(story.template, elementOf(info.selector).tag, content);
  return template === null ? story : { ...story, template };
}
