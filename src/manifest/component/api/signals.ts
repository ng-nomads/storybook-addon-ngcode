/**
 * The public `signal()`, `computed()` and `linkedSignal()` members. A parent can
 * read them through a template ref. Protected and private members are left out.
 */
import { withSources } from '../../field-sources';
import type { ManifestSignal } from '../../manifest-types';
import { isHidden } from '../../typescript/ast-helpers';
import { memberType, type TypeTools, valueType } from '../../typescript/type-text';
import type { ClassMember } from '../members';
import { memberDocs, typeFact } from './member-facts';

const SIGNALS = new Set(['signal', 'computed', 'linkedSignal']);

/** The signal of one member, or undefined. */
function readSignal(tools: TypeTools, member: ClassMember): ManifestSignal | undefined {
  if (!member.callee || !SIGNALS.has(member.callee) || isHidden(tools.ts, member.node)) return undefined;
  const fact = typeFact(tools, valueType(tools, memberType(tools, member.node)!), member.call?.typeArguments?.[0]);
  return withSources(
    {
      name: member.name,
      declaration: `${member.callee}()` as ManifestSignal['declaration'],
      type: fact.type,
      writable: member.callee !== 'computed',
      ...memberDocs(tools, member),
    },
    'source',
    { type: fact.origin },
  );
}

/** All public signals, in member order. */
export function readSignals(tools: TypeTools, members: ClassMember[]): ManifestSignal[] {
  return members.flatMap((member) => readSignal(tools, member) ?? []);
}
