/** Unit tests: selectors, slots, literal values and the Storybook merge rules. */
import { describe, expect, it } from 'vitest';
import ts from 'typescript';

import { compiledSelector, parseSelector, splitSelectors } from '../../src/manifest/component/selector';
import { readSlots } from '../../src/manifest/component/slots';
import { combineArgs, combineParameters } from '../../src/manifest/story/merge';
import { COMPUTED, literalValue } from '../../src/manifest/typescript/literal-value';

/** The literal value of one expression. */
function valueOf(code: string): unknown {
  const file = ts.createSourceFile('x.ts', `const x = ${code};`, ts.ScriptTarget.Latest, true);
  const statement = file.statements[0] as ts.VariableStatement;
  return literalValue({ ts }, statement.declarationList.declarations[0]!.initializer!);
}

describe('selectors', () => {
  it('gives the compiled form that Angular stores in ɵcmp.selectors', () => {
    expect(splitSelectors('acme-a, button[acmeA], [x="1,2"]')).toEqual(['acme-a', 'button[acmeA]', '[x="1,2"]']);
    expect(compiledSelector(parseSelector('acme-a'))).toEqual(['acme-a']);
    expect(compiledSelector(parseSelector('button[acmeA]'))).toEqual(['button', 'acmeA', '']);
    expect(compiledSelector(parseSelector('[type="text"]'))).toEqual(['', 'type', 'text']);
    expect(compiledSelector(parseSelector('a.big:not(.x)'))).toEqual(['a', 8, 'big']);
  });
});

describe('slots', () => {
  it('reads double and single quotes and skips slots in comments', () => {
    const slots = readSlots(`<!-- <ng-content select="x" /> --><ng-content select='[a]'></ng-content><ng-content/>`);
    expect(slots.map((slot) => [slot.selector, slot.description])).toEqual([['[a]', '<ng-content select="x" />'], ['*', undefined]]);
  });
});

describe('literal values', () => {
  it('reads literals and marks the rest computed', () => {
    expect(valueOf(`{ a: 'x', b: -1, c: [true, null], 'd-e': \`t\` }`)).toEqual({ a: 'x', b: -1, c: [true, null], 'd-e': 't' });
    expect(valueOf('{ a: fn(), b: 1 }')).toEqual({ a: COMPUTED, b: 1 });
    expect(valueOf('{ ...other }')).toBe(COMPUTED);
    expect(valueOf('`a${b}`')).toBe(COMPUTED);
  });
});

describe('Storybook merge rules', () => {
  it('merges parameters deep and replaces arrays, as combineParameters does', () => {
    expect(combineParameters({ a: { b: 1, c: [1] } }, { a: { c: [2], d: 2 }, e: 1 })).toEqual({ a: { b: 1, c: [2], d: 2 }, e: 1 });
    expect(combineParameters({ a: 1 }, COMPUTED)).toBe(COMPUTED);
  });

  it('merges args flat', () => {
    expect(combineArgs({ a: 1, b: { x: 1 } }, undefined, { b: { y: 2 } })).toEqual({ a: 1, b: { y: 2 } });
    expect(combineArgs({ a: 1 }, COMPUTED)).toBe(COMPUTED);
  });
});
