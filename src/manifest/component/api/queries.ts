/**
 * The content queries: `contentChild()`, `contentChild.required()`,
 * `contentChildren()`, `@ContentChild()` and `@ContentChildren()`. For a
 * `TemplateRef` query it also gives the template context type (`let-row`).
 */
import type * as TS from 'typescript';

import { withSources } from '../../field-sources';
import type { ManifestQuery, TemplateContext } from '../../manifest-types';
import { decoratorCall, propertyOf, stringOf } from '../../typescript/ast-helpers';
import { elementType, memberType, typeName, type TypeTools, valueType } from '../../typescript/type-text';
import type { ClassMember } from '../members';
import { memberDocs, optionsAt, typeFact, writtenType } from './member-facts';
import { contextOf } from './template-context';

interface QueryCall {
  args: readonly TS.Expression[];
  declaration: ManifestQuery['declaration'];
  signal: boolean;
}

const SIGNAL_QUERIES = new Set(['contentChild', 'contentChild.required', 'contentChildren']);

/** The query call of a member: a signal query or a query decorator. */
function queryCall(tools: TypeTools, member: ClassMember): QueryCall | undefined {
  if (member.callee && SIGNAL_QUERIES.has(member.callee)) {
    return { args: member.call!.arguments, declaration: `${member.callee}()` as ManifestQuery['declaration'], signal: true };
  }
  for (const name of ['ContentChild', 'ContentChildren'] as const) {
    const call = decoratorCall(tools.ts, member.node, name);
    if (call) return { args: call.arguments, declaration: `@${name}()`, signal: false };
  }
  return undefined;
}

/** The type of one result: no wrapper, no list, no `undefined`. */
function resultTypeOf(tools: TypeTools, member: ClassMember, query: QueryCall): TS.Type | undefined {
  const type = memberType(tools, member.node);
  if (!type) return undefined;
  const value = query.signal ? valueType(tools, type) : type;
  return tools.checker.getNonNullableType(elementType(tools, tools.checker.getNonNullableType(value)));
}

/** The query of one member, or undefined when the member is not a content query. */
function readQuery(tools: TypeTools, member: ClassMember): ManifestQuery | undefined {
  const query = queryCall(tools, member);
  const locatorNode = query?.args[0];
  if (!query || !locatorNode) return undefined;
  const options = optionsAt(tools, query.args, 1);
  const read = options && propertyOf(tools.ts, options, 'read');
  const result = resultTypeOf(tools, member, query);
  const fact = typeFact(tools, result, query.signal ? undefined : writtenType(tools, member.node));
  const isRef = stringOf(tools.ts, locatorNode) !== undefined;
  const template = [locatorNode.getText(), read?.getText(), result && typeName(result)].includes('TemplateRef');
  const context: TemplateContext | undefined = template ? contextOf(tools, locatorNode, result) : undefined;
  return withSources(
    {
      property: member.name,
      declaration: query.declaration,
      multiple: query.declaration.includes('Children'),
      required: query.declaration === 'contentChild.required()',
      locator: locatorNode.getText(),
      locatorKind: isRef ? ('ref' as const) : ('type' as const),
      read: read?.getText(),
      template,
      resultType: fact.type,
      context,
      ...memberDocs(tools, member),
    },
    'source',
    { resultType: fact.origin, context: 'types' },
  );
}

/** All content queries, in member order. */
export function readQueries(tools: TypeTools, members: ClassMember[]): ManifestQuery[] {
  return members.flatMap((member) => readQuery(tools, member) ?? []);
}
