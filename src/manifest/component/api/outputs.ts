/**
 * The outputs: `output()`, `outputFromObservable()`, `@Output()`, the `outputs`
 * array of the decorator, and the change event of each `model()`. The order is
 * the order of the compiled definition (the array first, then the members).
 */
import type * as TS from 'typescript';

import { withSources } from '../../field-sources';
import type { ManifestInput, ManifestOutput } from '../../manifest-types';
import { decoratorCall, propertyOf, stringOf } from '../../typescript/ast-helpers';
import { memberType, type TypeTools, valueType } from '../../typescript/type-text';
import type { MetaBinding } from '../component-meta';
import type { ClassMember } from '../members';
import { decoratorArgs, initializerOf, memberDocs, optionsAt, typeFact, writtenType } from './member-facts';

/** The type argument written in `new EventEmitter<T>()` or `output<T>()`. */
function writtenTypeArgument(tools: TypeTools, member: ClassMember): TS.Node | undefined {
  const initializer = initializerOf(tools, member.node);
  if (initializer && tools.ts.isNewExpression(initializer)) return initializer.typeArguments?.[0];
  return member.call?.typeArguments?.[0] ?? writtenType(tools, member.node);
}

/** One output of a member, with its declaration kind and public name. */
function memberOutput(
  tools: TypeTools,
  member: ClassMember,
  name: string,
  declaration: ManifestOutput['declaration'],
): ManifestOutput {
  const fact = typeFact(tools, valueType(tools, memberType(tools, member.node)!), writtenTypeArgument(tools, member));
  return withSources(
    { name, property: member.name, type: fact.type, declaration, ...memberDocs(tools, member) },
    'source',
    { type: fact.origin },
  );
}

/** The alias in the options object at `index` of the call. */
function callAlias(tools: TypeTools, member: ClassMember, index: number): string | undefined {
  const options = optionsAt(tools, member.call?.arguments, index);
  return stringOf(tools.ts, options && propertyOf(tools.ts, options, 'alias'));
}

/** The change event of a `model()` input: `pageChange` for `[(page)]`. */
function modelOutput(tools: TypeTools, member: ClassMember, input: ManifestInput | undefined): ManifestOutput {
  const twoWayBinding = input?.name ?? member.name;
  const output = memberOutput(tools, member, `${twoWayBinding}Change`, 'model()');
  return { ...output, fromModel: true, twoWayBinding, fieldSources: { ...output.fieldSources, fromModel: 'source', twoWayBinding: 'source' } };
}

/** The output of one member, or undefined when the member is not an output. */
function readMemberOutput(tools: TypeTools, member: ClassMember, inputs: ManifestInput[]): ManifestOutput | undefined {
  const { callee } = member;
  if (callee === 'output') return memberOutput(tools, member, callAlias(tools, member, 0) ?? member.name, 'output()');
  if (callee === 'outputFromObservable') {
    return memberOutput(tools, member, callAlias(tools, member, 1) ?? member.name, 'outputFromObservable()');
  }
  if (callee === 'model' || callee === 'model.required') {
    return modelOutput(tools, member, inputs.find((input) => input.property === member.name));
  }
  const decorator = decoratorCall(tools.ts, member.node, 'Output');
  if (!decorator) return undefined;
  return memberOutput(tools, member, stringOf(tools.ts, decoratorArgs(decorator)[0]) ?? member.name, '@Output()');
}

/** An entry of the `outputs` array of the decorator. */
function metaOutput(tools: TypeTools, binding: MetaBinding, member: ClassMember | undefined): ManifestOutput {
  if (member) return memberOutput(tools, member, binding.name, 'outputs');
  return withSources({ name: binding.name, property: binding.property, declaration: 'outputs' as const }, 'source');
}

/** All outputs, in the order of the compiled definition. */
export function readOutputs(
  tools: TypeTools,
  members: ClassMember[],
  meta: MetaBinding[],
  inputs: ManifestInput[],
): ManifestOutput[] {
  const byName = new Map(members.map((member) => [member.name, member]));
  const outputs = new Map<string, ManifestOutput>();
  for (const binding of meta) outputs.set(binding.property, metaOutput(tools, binding, byName.get(binding.property)));
  for (const member of members) {
    const output = readMemberOutput(tools, member, inputs);
    if (output) outputs.set(member.name, output);
  }
  return [...outputs.values()];
}
