/**
 * Reads the annotations of a CSF object literal (meta, story or preview): args,
 * parameters, render and component. CSF 3 objects and CSF Next calls
 * (`preview.meta({...})`, `meta.story({...})`) give the same result.
 */
import type * as TS from 'typescript';

import { calleeName, propertyOf, stringOf, unwrapExpression } from '../typescript/ast-helpers';
import { constDeclaration, type LiteralContext, literalValue } from '../typescript/literal-value';
import type { TypeTools } from '../typescript/type-text';
import { renderTemplateOf, type RenderTemplate } from './render-template';

/** The parts of one annotations object that the manifest uses. */
export interface Annotations {
  /** The literal args; `COMPUTED` parts are not literals. */
  args?: unknown;
  parameters?: unknown;
  render?: RenderTemplate;
  component?: TS.Expression;
  name?: string;
}

/** The object literal of a value: an object, a `const`, or the argument of a call. */
export function objectOf(
  tools: LiteralContext,
  node: TS.Expression | undefined,
  depth = 0,
): TS.ObjectLiteralExpression | undefined {
  if (!node || depth > 4) return undefined;
  const value = unwrapExpression(tools.ts, node);
  if (tools.ts.isObjectLiteralExpression(value)) return value;
  if (tools.ts.isCallExpression(value)) return objectOf(tools, value.arguments[0], depth + 1);
  if (tools.ts.isIdentifier(value)) return objectOf(tools, constDeclaration(tools, value)?.initializer, depth + 1);
  return undefined;
}

/** The annotations of an object literal. */
export function readAnnotations(tools: TypeTools, object: TS.ObjectLiteralExpression | undefined): Annotations {
  if (!object) return {};
  const value = (key: string) => propertyOf(tools.ts, object, key);
  const args = value('args');
  const parameters = value('parameters');
  const render = value('render');
  return {
    args: args && literalValue(tools, args),
    parameters: parameters && literalValue(tools, parameters),
    render: render && renderTemplateOf(tools, render),
    component: value('component'),
    name: stringOf(tools.ts, value('name')),
  };
}

/** True when the call is `x.meta(...)` or `defineMeta(...)` (CSF Next). */
export function isMetaCall(tools: TypeTools, node: TS.Expression | undefined): boolean {
  const value = node && unwrapExpression(tools.ts, node);
  const name = calleeName(tools.ts, value);
  return !!name && (name.endsWith('.meta') || name === 'defineMeta');
}

/** True when the call is `meta.story(...)` (CSF Next). */
export function isStoryCall(tools: TypeTools, node: TS.Expression): boolean {
  return calleeName(tools.ts, unwrapExpression(tools.ts, node))?.endsWith('.story') ?? false;
}
