import { describe, expect, it } from 'vitest';

import { handFiles, legacyFiles, ngcodeFiles, ngcodeOptions, pickFiles } from '../src/files/hand-files';

describe('legacyFiles (same as the first addon)', () => {
  it('reads parameters.code as an object', () => {
    expect(legacyFiles({ code: { html: '<a></a>' } }, {})).toEqual({ html: '<a></a>' });
  });

  it('calls parameters.code with the args', () => {
    const code = (args: Record<string, unknown>) => ({ html: `<b>${args['label']}</b>` });
    expect(legacyFiles({ code }, { label: 'Hi' })).toEqual({ html: '<b>Hi</b>' });
  });

  it('falls back to docs.sampleCode, then docs.source.code', () => {
    expect(legacyFiles({ docs: { sampleCode: { ts: 'x' } } }, {})).toEqual({ ts: 'x' });
    expect(legacyFiles({ docs: { source: { code: '<c></c>' } } }, {})).toEqual({ html: '<c></c>' });
    expect(legacyFiles({ docs: { source: { code: '  ' } } }, {})).toBeNull();
    expect(legacyFiles({}, {})).toBeNull();
  });
});

describe('parameters.ngcode', () => {
  it('keeps only the file keys', () => {
    expect(pickFiles({ html: 'a', importPath: 'x', scss: '' })).toEqual({ html: 'a' });
  });

  it('reads files from an object or a function of the args', () => {
    expect(ngcodeFiles({ ngcode: { ts: 't' } }, {})).toEqual({ ts: 't' });
    expect(ngcodeFiles({ ngcode: (a: Record<string, unknown>) => ({ html: String(a['n']) }) }, { n: 3 })).toEqual({ html: '3' });
  });

  it('reads options only from the object form', () => {
    expect(ngcodeOptions({ ngcode: { importPath: '@acme/ui' } })).toEqual({ importPath: '@acme/ui' });
    expect(ngcodeOptions({ ngcode: () => ({}) })).toEqual({});
  });

  it('wins over parameters.code when it has a file', () => {
    const parameters = { code: { html: 'old', ts: 'old' }, ngcode: { html: 'new' } };
    expect(handFiles(parameters, {})).toEqual({ html: 'new' });
  });

  it('leaves parameters.code in use when it has only options', () => {
    const parameters = { code: { html: 'old' }, ngcode: { importPath: '@acme/ui' } };
    expect(handFiles(parameters, {})).toEqual({ html: 'old' });
  });
});
