import { describe, expect, it } from 'vitest';

import { storyCode } from '../src/files/story-code';
import { ButtonComponent, CardComponent } from './fixtures/fake-components';

const ANGULAR_TS_START = "import { Component } from '@angular/core';";

describe('storyCode for other frameworks', () => {
  const ReactButton = (props: { label: string }) => props.label;

  it('shows only the hand-written files, with the default labels', () => {
    const result = storyCode({ parameters: { code: { html: '<b></b>' } }, args: { label: 'x' }, component: ReactButton });
    expect(result).toEqual({ code: { html: '<b></b>' } });
  });

  it('shows nothing when nothing is written', () => {
    expect(storyCode({ parameters: {}, args: {}, component: ReactButton })).toEqual({ code: null });
    expect(storyCode({ parameters: {}, args: {} })).toEqual({ code: null });
  });

  it('never asks for a render template', () => {
    const renderTemplate = () => {
      throw new Error('must not be called');
    };
    expect(storyCode({ parameters: {}, args: {}, component: ReactButton, renderTemplate }).code).toBeNull();
  });
});

describe('storyCode for Angular stories', () => {
  const args = { label: 'Save', disabled: true, clicked: () => 0 };

  it('makes the HTML and TS and Angular labels', () => {
    const result = storyCode({ parameters: { ngcode: { importPath: '@acme/ui' } }, args, component: ButtonComponent });
    expect(result.code?.html).toBe('<acme-button label="Save" [disabled]="true" (clicked)="onClicked($event)"></acme-button>');
    expect(result.code?.ts?.startsWith(ANGULAR_TS_START)).toBe(true);
    expect(result.code?.ts).toContain("import { ButtonComponent } from '@acme/ui';");
    expect(result.code?.scss).toBeUndefined();
    expect(result.labels?.html).toBe('button.component.html');
  });

  it('shows the render template instead of the generated one', () => {
    const template = '<acme-button [label]="label" (clicked)="clicked($event)"></acme-button>';
    const result = storyCode({ parameters: {}, args, component: ButtonComponent, renderTemplate: () => template });
    expect(result.code?.html).toBe(template);
    expect(result.code?.ts).toContain("  protected label = 'Save';");
    expect(result.code?.ts).toContain('  protected clicked(event: unknown): void {}');
  });

  it('keeps hand-written files and fills only the missing ones', () => {
    const parameters = { code: { html: '<acme-button label="Hand"></acme-button>', scss: ':host {}' } };
    const result = storyCode({ parameters, args, component: ButtonComponent });
    expect(result.code?.html).toBe('<acme-button label="Hand"></acme-button>');
    expect(result.code?.scss).toBe(':host {}');
    expect(result.code?.ts).toContain('<acme-button label="Hand"></acme-button>');
  });

  it('keeps a full hand-written set as it is', () => {
    const code = { html: 'h', ts: 't', scss: 's' };
    expect(storyCode({ parameters: { code }, args, component: ButtonComponent }).code).toEqual(code);
  });

  it('adds projected content from ngcode.content', () => {
    const parameters = { ngcode: { content: (a: Record<string, unknown>) => `<p>${a['body']}</p>` } };
    const result = storyCode({ parameters, args: { title: 'T', body: 'Hello' }, component: CardComponent });
    expect(result.code?.html).toBe('<acme-card title="T"><p>Hello</p></acme-card>');
  });

  it('turns generation off with generate: false', () => {
    const result = storyCode({ parameters: { ngcode: { generate: false } }, args, component: ButtonComponent });
    expect(result.code).toBeNull();
  });
});
