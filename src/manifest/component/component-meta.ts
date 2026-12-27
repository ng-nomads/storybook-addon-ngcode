/**
 * Reads the `@Component({...})` decorator: selector, `exportAs`, `standalone`,
 * the `inputs` and `outputs` arrays and the template text.
 */
import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import type * as TS from 'typescript';

import { decoratorCall, propertyOf, stringOf, unwrapExpression } from '../typescript/ast-helpers';
import { COMPUTED, literalValue } from '../typescript/literal-value';
import type { TypeTools } from '../typescript/type-text';

/** One entry of the `inputs` or `outputs` array of the decorator. */
export interface MetaBinding {
  property: string;
  name: string;
  required?: boolean;
  transform?: string;
}

export interface ComponentMeta {
  selector: string;
  exportAs: string[];
  standalone: boolean;
  inputs: MetaBinding[];
  outputs: MetaBinding[];
  /** The template text, or undefined when it is not a literal. */
  template?: string;
}

/** The selector Angular gives a component without one. */
const DEFAULT_SELECTOR = 'ng-component';

/** The object literal of `@Component({...})`, or undefined when there is none. */
export function componentDecorator(tools: TypeTools, node: TS.ClassDeclaration): TS.ObjectLiteralExpression | undefined {
  const call = decoratorCall(tools.ts, node, 'Component');
  const argument = call?.arguments[0] && unwrapExpression(tools.ts, call.arguments[0]);
  return argument && tools.ts.isObjectLiteralExpression(argument) ? argument : undefined;
}

/** A string value of the decorator; a `const` is followed. */
function textValue(tools: TypeTools, node: TS.Expression | undefined): string | undefined | typeof COMPUTED {
  if (!node) return undefined;
  const value = literalValue(tools, node);
  return typeof value === 'string' ? value : COMPUTED;
}

/** `'prop'`, `'prop: alias'` or `{ name, alias, required, transform }`. */
function metaBinding(tools: TypeTools, node: TS.Expression): MetaBinding | undefined {
  const { ts } = tools;
  const text = stringOf(ts, node);
  if (text !== undefined) {
    const [property, alias] = text.split(':').map((part) => part.trim());
    return property ? { property, name: alias || property } : undefined;
  }
  if (!ts.isObjectLiteralExpression(node)) return undefined;
  const property = stringOf(ts, propertyOf(ts, node, 'name'));
  if (!property) return undefined;
  const required = propertyOf(ts, node, 'required')?.kind === ts.SyntaxKind.TrueKeyword;
  return {
    property,
    name: stringOf(ts, propertyOf(ts, node, 'alias')) ?? property,
    ...(required ? { required } : {}),
    transform: propertyOf(ts, node, 'transform')?.getText(),
  };
}

/** The entries of the `inputs` or `outputs` array. */
function metaBindings(tools: TypeTools, node: TS.Expression | undefined): MetaBinding[] {
  const list = node && unwrapExpression(tools.ts, node);
  if (!list || !tools.ts.isArrayLiteralExpression(list)) return [];
  return list.elements.flatMap((element) => metaBinding(tools, element) ?? []);
}

/** The inline template, or the file of `templateUrl`. */
function templateText(tools: TypeTools, object: TS.ObjectLiteralExpression): string | undefined {
  const inline = textValue(tools, propertyOf(tools.ts, object, 'template'));
  if (inline !== undefined) return inline === COMPUTED ? undefined : inline;
  const url = textValue(tools, propertyOf(tools.ts, object, 'templateUrl'));
  if (url === undefined || url === COMPUTED) return undefined;
  const file = resolve(dirname(object.getSourceFile().fileName), url);
  return readFileSync(file, 'utf8');
}

/** The facts of the decorator. Throws when the selector is not a literal. */
export function readComponentMeta(tools: TypeTools, object: TS.ObjectLiteralExpression): ComponentMeta {
  const { ts } = tools;
  const selector = textValue(tools, propertyOf(ts, object, 'selector'));
  if (selector === COMPUTED) throw new Error('the selector is not a string literal');
  const exportAs = textValue(tools, propertyOf(ts, object, 'exportAs'));
  const standalone = propertyOf(ts, object, 'standalone');
  return {
    selector: selector ?? DEFAULT_SELECTOR,
    exportAs: typeof exportAs === 'string' ? exportAs.split(',').map((name) => name.trim()).filter(Boolean) : [],
    standalone: standalone?.kind !== ts.SyntaxKind.FalseKeyword,
    inputs: metaBindings(tools, propertyOf(ts, object, 'inputs')),
    outputs: metaBindings(tools, propertyOf(ts, object, 'outputs')),
    template: templateText(tools, object),
  };
}
