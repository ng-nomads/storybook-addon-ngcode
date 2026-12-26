/**
 * The files of an Angular story. Hand-written files come first; a template from
 * the story render comes next; the rest is made from the component definition.
 */
import type { CodeFiles, CodeLabels, NgCodeOptions } from '../constants';
import type { ComponentInfo } from './component-def';
import { generateHostComponent } from './host-component';
import { angularLabels } from './labels';
import { generateTemplate } from './template/template';

type Args = Record<string, unknown>;

export interface AngularStory {
  info: ComponentInfo;
  args: Args;
  /** The files written by the author; they always win. */
  hand: CodeFiles | null;
  options: NgCodeOptions;
  /** Gives the template of the story render, when it has one. */
  renderTemplate?: () => string | undefined;
}

export interface StoryCode {
  code: CodeFiles | null;
  labels?: CodeLabels;
}

/** The projected content from `ngcode.content`, a string or a function of the args. */
export function contentOf(options: NgCodeOptions, args: Args): string {
  const content = typeof options.content === 'function' ? options.content(args) : options.content;
  return typeof content === 'string' ? content : '';
}

/** The HTML: hand-written, else the render template, else made from the component. */
export function storyHtml(story: AngularStory): string | undefined {
  if (story.hand?.html) return story.hand.html;
  const rendered = story.renderTemplate?.();
  if (rendered?.trim()) return rendered.trim();
  return generateTemplate(story.info, story.args, contentOf(story.options, story.args)) ?? undefined;
}

/** The TS: hand-written, else a host component that uses the HTML. */
export function storyTs(story: AngularStory, html: string | undefined): string | undefined {
  if (story.hand?.ts) return story.hand.ts;
  if (!html || !story.info.className) return undefined;
  return generateHostComponent({
    className: story.info.className,
    importPath: story.options.importPath,
    template: html,
    args: story.args,
  });
}

/** Drops the files that are not set. */
function present(files: CodeFiles): CodeFiles | null {
  const entries = Object.entries(files).filter(([, text]) => !!text);
  return entries.length ? Object.fromEntries(entries) : null;
}

/** All files and the Angular labels of one story. */
export function angularStoryCode(story: AngularStory): StoryCode {
  const labels = angularLabels(story.info.className);
  if (story.options.generate === false) return { code: story.hand, labels };
  const html = storyHtml(story);
  const ts = storyTs(story, html);
  return { code: present({ html, ts, scss: story.hand?.scss }), labels };
}
