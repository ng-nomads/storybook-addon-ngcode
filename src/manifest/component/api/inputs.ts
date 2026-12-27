/**
 * The inputs: `input()`, `input.required()`, `model()`, `model.required()`,
 * `@Input()` and the `inputs` array of the decorator, in the order of the
 * compiled definition (the array first, then the members).
 */
import type * as TS from 'typescript';

import { withSources } from '../../field-sources';
import type { ManifestInput } from '../../manifest-types';
import { decoratorCall, propertyOf, stringOf } from '../../typescript/ast-helpers';
import { literalText, literalValue } from '../../typescript/literal-value';
import { firstParameterType, memberType, typeArguments, type TypeTools, valueType } from '../../typescript/type-text';
import type { MetaBinding } from '../component-meta';
import type { ClassMember } from '../members';
import { decoratorArgs, initializerOf, memberDocs, optionsAt, typeFact, writtenType } from './member-facts';

const SIGNAL_INPUTS = new Set(['input', 'input.required', 'model', 'model.required']);

/** True when the node is the literal `true`. */
function isTrue(tools: TypeTools, node: TS.Expression | undefined): boolean {
  return !!node && literalValue(tools, node) === true;
}

/** An input made by `input()` or `model()`, with or without `.required`. */
function signalInput(tools: TypeTools, member: ClassMember): ManifestInput {
  const call = member.call!;
  const callee = member.callee!;
  const required = callee.endsWith('.required');
  const options = optionsAt(tools, call.arguments, required ? 0 : 1);
  const transform = options && propertyOf(tools.ts, options, 'transform');
  const written = call.typeArguments?.[transform ? 1 : 0] ?? call.typeArguments?.[0];
  const signalType = memberType(tools, member.node)!;
  const fact = typeFact(tools, valueType(tools, signalType), written);
  const after = transform ? typeFact(tools, typeArguments(tools, signalType)[0], call.typeArguments?.[0]) : undefined;
  const first = required ? undefined : call.arguments[0];
  return withSources(
    {
      name: stringOf(tools.ts, options && propertyOf(tools.ts, options, 'alias')) ?? member.name,
      property: member.name,
      type: fact.type,
      valueType: after?.type,
      required,
      defaultValue: first && literalText(tools, first),
      api: callee.startsWith('model') ? 'model' : 'signal',
      declaration: `${callee}()` as ManifestInput['declaration'],
      transform: transform?.getText(),
      ...memberDocs(tools, member),
    },
    'source',
    { type: fact.origin, valueType: after?.origin },
  );
}

/** An input made by `@Input()`, `@Input('alias')` or `@Input({ ... })`. */
function decoratorInput(tools: TypeTools, member: ClassMember, meta?: MetaBinding): ManifestInput {
  const { ts } = tools;
  const args = decoratorArgs(decoratorCall(ts, member.node, 'Input'));
  const options = optionsAt(tools, args, 0);
  const transformNode = options && propertyOf(ts, options, 'transform');
  const declared = typeFact(tools, memberType(tools, member.node), writtenType(tools, member.node));
  const fact = transformNode ? typeFact(tools, firstParameterType(tools, transformNode), undefined) : declared;
  const initializer = initializerOf(tools, member.node);
  return withSources(
    {
      name: meta?.name ?? stringOf(ts, args[0]) ?? stringOf(ts, options && propertyOf(ts, options, 'alias')) ?? member.name,
      property: member.name,
      type: fact.type,
      valueType: transformNode ? declared.type : undefined,
      required: meta?.required ?? isTrue(tools, options && propertyOf(ts, options, 'required')),
      defaultValue: initializer && literalText(tools, initializer),
      api: 'decorator',
      declaration: meta ? 'inputs' : '@Input()',
      transform: meta?.transform ?? transformNode?.getText(),
      ...memberDocs(tools, member),
    },
    'source',
    { type: fact.origin, valueType: declared.origin },
  );
}

/** An entry of the `inputs` array that has no class member. */
function metaOnlyInput(meta: MetaBinding): ManifestInput {
  const input = { name: meta.name, property: meta.property, required: !!meta.required, transform: meta.transform };
  return withSources({ ...input, api: 'decorator', declaration: 'inputs' }, 'source') as ManifestInput;
}

/** The input of one member, or undefined when the member is not an input. */
function memberInput(tools: TypeTools, member: ClassMember): ManifestInput | undefined {
  if (member.callee && SIGNAL_INPUTS.has(member.callee)) return signalInput(tools, member);
  if (decoratorCall(tools.ts, member.node, 'Input')) return decoratorInput(tools, member);
  return undefined;
}

/** All inputs, in the order of the compiled definition. */
export function readInputs(tools: TypeTools, members: ClassMember[], meta: MetaBinding[]): ManifestInput[] {
  const byName = new Map(members.map((member) => [member.name, member]));
  const inputs = new Map<string, ManifestInput>();
  for (const binding of meta) {
    const member = byName.get(binding.property);
    inputs.set(binding.property, member ? decoratorInput(tools, member, binding) : metaOnlyInput(binding));
  }
  for (const member of members) {
    const input = memberInput(tools, member);
    if (input) inputs.set(member.name, input);
  }
  return [...inputs.values()];
}
