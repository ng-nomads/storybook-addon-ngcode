import { describe, expect, it } from 'vitest';

import { insertContent, projectContent } from '../src/angular/project-content';
import { CardComponent } from './fixtures/fake-components';

describe('projectContent', () => {
  const generated = { template: '<div><acme-card [title]="title"></acme-card></div>', userDefinedTemplate: false };
  const options = { content: '<p>Body</p>' };

  it('puts the content into the generated template', () => {
    const story = projectContent(generated, CardComponent, options, {});
    expect(story.template).toBe('<div><acme-card [title]="title"><p>Body</p></acme-card></div>');
    expect(generated.template).not.toContain('Body');
  });

  it('calls a content function with the args', () => {
    const story = projectContent(generated, CardComponent, { content: (a) => String(a['text']) }, { text: 'Hi' });
    expect(story.template).toContain('>Hi</acme-card>');
  });

  it('leaves author templates, other frameworks and empty content alone', () => {
    const authored = { ...generated, userDefinedTemplate: true };
    expect(projectContent(authored, CardComponent, options, {})).toBe(authored);
    const vue = { template: '<Card />' };
    expect(projectContent(vue, { name: 'Card' }, options, {})).toBe(vue);
    expect(projectContent(generated, CardComponent, {}, {})).toBe(generated);
  });

  it('gives null when the closing tag is missing', () => {
    expect(insertContent('<x></x>', 'acme-card', 'a')).toBeNull();
  });
});
