/**
 * Makes the TS of an Angular story: a standalone host component that imports the
 * component and uses the template. Standalone is the default from Angular 19, so
 * there is no NgModule and no `standalone: true`.
 */
import { kebabName } from './labels';
import { templateMembers, type TemplateMembers } from './template/template-members';
import { valueLiteral } from './template/template-values';

type Args = Record<string, unknown>;

export interface HostInput {
  /** The class of the component, for example `ButtonComponent`. */
  className: string;
  /** The module path of the import; when missing, a comment asks the author to set it. */
  importPath?: string;
  /** The template of the host. */
  template: string;
  /** The story args, used as the start values of fields. */
  args: Args;
}

/** The comment shown when no import path is set. */
export const IMPORT_PATH_HINT =
  '// Set parameters.ngcode.importPath (story or preview) to show the real import path.';

/** The import line of the component, with a hint when the path is not known. */
export function importLine(className: string, importPath?: string): string {
  if (importPath) return `import { ${className} } from '${importPath}';`;
  return `${IMPORT_PATH_HINT}\nimport { ${className} } from './${kebabName(className)}.component';`;
}

/** Makes the template safe inside a backtick string. */
function escapeTemplate(template: string): string {
  return template.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${');
}

/** The `template:` property, with the template indented inside the decorator. */
function templateProperty(template: string): string {
  const body = escapeTemplate(template)
    .split('\n')
    .map((line) => (line ? `    ${line}` : line))
    .join('\n');
  return `  template: \`\n${body}\n  \`,`;
}

/** One field, with the arg value as its start value when the arg is set. */
function fieldLine(name: string, args: Args): string {
  const value = args[name];
  if (value === undefined || typeof value === 'function') return `  protected ${name}: unknown;`;
  return `  protected ${name} = ${valueLiteral(value)};`;
}

/** The fields and methods of the class body. */
function classBody(members: TemplateMembers, args: Args): string[] {
  const fields = members.fields.map((name) => fieldLine(name, args));
  const methods = members.methods.map((method) =>
    method.takesEvent
      ? `  protected ${method.name}(event: unknown): void {}`
      : `  protected ${method.name}(): void {}`,
  );
  return [...fields, ...(fields.length && methods.length ? [''] : []), ...methods];
}

/** The name of the host class: `ButtonComponent` gives `ButtonExampleComponent`. */
export function hostClassName(className: string): string {
  return `${className.replace(/Component$/, '')}ExampleComponent`;
}

/** The class declaration; an empty class stays on one line. */
function classBlock(name: string, body: string[]): string {
  if (!body.length) return `export class ${name} {}`;
  return `export class ${name} {\n${body.join('\n')}\n}`;
}

/** The whole TS file of the host component. */
export function generateHostComponent(input: HostInput): string {
  const members = templateMembers(input.template);
  return [
    "import { Component } from '@angular/core';",
    importLine(input.className, input.importPath),
    '',
    '@Component({',
    `  selector: 'app-${kebabName(input.className)}-example',`,
    `  imports: [${input.className}],`,
    templateProperty(input.template),
    '})',
    classBlock(hostClassName(input.className), classBody(members, input.args)),
    '',
  ].join('\n');
}
