/**
 * Reads the template of a story `render` function without running it. Only a
 * function that returns an object literal is read; its `template` must be a
 * literal. Anything else needs the browser and is marked `computed`.
 */
import type * as TS from 'typescript';

import { propertyOf, unwrapExpression } from '../typescript/ast-helpers';
import { literalValue } from '../typescript/literal-value';
import type { TypeTools } from '../typescript/type-text';

/**
 * `template`: the render gives this template. `none`: the render gives no
 * template, so Storybook makes one from the component. `computed`: unknown.
 */
export type RenderTemplate = { kind: 'template'; text: string } | { kind: 'none' } | { kind: 'computed' };

/** The expression that a function returns, when it has one simple return. */
function returnedExpression(tools: TypeTools, node: TS.Expression): TS.Expression | undefined {
  const { ts } = tools;
  const fn = unwrapExpression(ts, node);
  if (!ts.isArrowFunction(fn) && !ts.isFunctionExpression(fn)) return undefined;
  if (!ts.isBlock(fn.body)) return fn.body;
  const statements = fn.body.statements;
  const last = statements[statements.length - 1];
  return statements.length === 1 && last && ts.isReturnStatement(last) ? last.expression : undefined;
}

/** The template of a render function, as far as the source shows it. */
export function renderTemplateOf(tools: TypeTools, node: TS.Expression): RenderTemplate {
  const returned = returnedExpression(tools, node);
  const object = returned && unwrapExpression(tools.ts, returned);
  if (!object || !tools.ts.isObjectLiteralExpression(object)) return { kind: 'computed' };
  if (object.properties.some((property) => tools.ts.isSpreadAssignment(property))) return { kind: 'computed' };
  const template = propertyOf(tools.ts, object, 'template');
  if (!template) return { kind: 'none' };
  const text = literalValue(tools, template);
  return typeof text === 'string' ? { kind: 'template', text } : { kind: 'computed' };
}
