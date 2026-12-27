# @ng-nomads/storybook-addon-ngcode

A Storybook addon that shows the HTML, TS and SCSS of each story in a "Code" panel, with a copy button. Made for Angular, works with any Storybook framework: for an Angular story it writes the template and a host component for you, from the component and the current controls.

Site: [storybook-addon-ngcode.ngnomads.dev](https://storybook-addon-ngcode.ngnomads.dev)

## Quick start

1. Install: `npm install --save-dev @ng-nomads/storybook-addon-ngcode`
2. Register it in `.storybook/main.ts`:

   ```ts
   const config: StorybookConfig = {
     addons: ['@ng-nomads/storybook-addon-ngcode'],
   };
   ```

   With a CSF Next preview (`definePreview`), also list it in `.storybook/preview.ts`:

   ```ts
   import ngcode from '@ng-nomads/storybook-addon-ngcode';

   export default definePreview({ addons: [ngcode()] });
   ```

3. Open an Angular story. A "Code" panel appears next to Controls, with tabs such as `button.component.html` and `button.component.ts`, and a copy button on each tab. The code follows the controls.

For the real import path in the generated TS, set it once in `.storybook/preview.ts`:

```ts
export default {
  parameters: {
    ngcode: { importPath: '@acme/ui' },
  },
};
```

Works with Storybook 11. The Angular extras need Angular 21 or 22 (the versions Storybook 11 supports). Other frameworks get the panel with hand-written files only.

## Contents

- [What the Angular extras do](#what-the-angular-extras-do)
- [Other frameworks](#other-frameworks)
- [Turn off the built-in code panel](#turn-off-the-built-in-code-panel)
- [Story parameters](#story-parameters)
- [Options](#options)
- [Component manifest (optional)](#component-manifest-optional)
- [Tabs on a docs page](#tabs-on-a-docs-page)
- [API](#api)
- [Moving from storybook-addon-code](#moving-from-storybook-addon-code)
- [Demo](#demo)
- [Contributing](#contributing)

## What the Angular extras do

A story is an Angular story when its `component` is an Angular component class (it has the compiled definition `ɵcmp`). For such a story:

- **HTML.** When no HTML is written, the addon makes it from the component selector, inputs and outputs, and the current args:

  ```html
  <acme-button label="Save" [disabled]="true" variant="primary" (clicked)="onClicked($event)"></acme-button>
  ```

  Strings become plain attributes. Other values (numbers, booleans, `null`, arrays, objects) become property bindings. Args that are `undefined` or functions are left out. Every output gets an event binding. Signal inputs, `@Input()` inputs and aliases all work; the alias is the name in the template. A long tag gets one attribute per line.
- **Render template.** When the story `render` returns a `template`, the panel shows that template instead.
- **TS.** When no TS is written, the addon makes a standalone host component that uses the HTML:

  ```ts
  import { Component } from '@angular/core';
  import { ButtonComponent } from '@acme/ui';

  @Component({
    selector: 'app-button-example',
    imports: [ButtonComponent],
    template: `
      <acme-button label="Save" (clicked)="onClicked($event)"></acme-button>
    `,
  })
  export class ButtonExampleComponent {
    protected onClicked(event: unknown): void {}
  }
  ```

  The host is named after the component: `ButtonComponent` gives `ButtonExampleComponent` with the selector `app-button-example`. There is no NgModule and no `standalone: true` (standalone is the default from Angular 19). The class gets a method for each handler the template calls and a field for each simple name the template reads, with the arg value as its start value. Without an import path, a comment in the code asks you to set one.
- **Tab labels.** Tabs are named after the component class: `ButtonComponent` gives `button.component.html`, `button.component.ts` and `button.component.scss`. When the class name is not known, the tabs are HTML, TS and SCSS.

Hand-written files always win, file by file: write only `scss`, and the HTML and TS are still made for you.

The addon reads `ɵcmp` as a plain property. It imports no Angular package, so it loads in a Storybook of any framework.

## Other frameworks

For React, Vue, web components and the rest, the addon works exactly like `@ng-nomads/storybook-addon-code`: it shows the files in `parameters.code` (or `parameters.ngcode`), with the tabs HTML, TS and SCSS. Nothing is generated.

## Turn off the built-in code panel

The "Code" panel of this addon replaces the code panel of Storybook. Turn the Storybook panel off in `.storybook/preview.ts`:

```ts
export default {
  parameters: {
    docs: { codePanel: false },
  },
};
```

## Story parameters

Write files in `parameters.ngcode` or `parameters.code` on a story or a component. Any subset of the three files is fine.

```ts
export const Default: Story = {
  parameters: {
    ngcode: {
      html: '<acme-button label="Save" (clicked)="onSave()" />',
      scss: ':host { display: block; }',
    },
  },
};
```

For code that depends on the controls, pass a function of the args. It is called on every render:

```ts
export const Playground: Story = {
  parameters: {
    ngcode: (args) => ({
      html: `<acme-button label="${args.label}" [disabled]="${args.disabled}" />`,
    }),
  },
};
```

Where the files come from, first match wins:

1. `parameters.ngcode`, when it has at least one of `html`, `ts`, `scss`. Then `parameters.code` is not read.
2. `parameters.code`.
3. `parameters.docs.sampleCode` (same shape as `parameters.code`).
4. `parameters.docs.source.code`, shown as HTML.

For an Angular story, the missing HTML and TS are then made as described above. A story with no files shows "This story has no code sample."

## Options

Options go in the object form of `parameters.ngcode`, on a story, a component or in `.storybook/preview.ts`. Storybook merges parameters, so an option set in the preview reaches every story. The function form of `parameters.ngcode` gives files only.

| Option | Type | Default | Meaning |
| --- | --- | --- | --- |
| `importPath` | `string` | none | Module path in the generated TS import, for example `'@acme/ui'`. Without it, the import uses `./<name>.component` and a comment asks you to set it. |
| `componentName` | `string` | the class name | The class name to use, when your build shortens class names. |
| `content` | `string` or `(args) => string` | none | HTML put between the tags of the generated template (content projection), in the code and on the screen. |
| `generate` | `boolean` | `true` | Set to `false` to show only hand-written files. The Angular labels stay. |

`content` is for stories without a template. The addon puts it into the template that Storybook makes, so the projected content shows on the screen too. A story with its own template keeps it unchanged, and the panel shows that template:

```ts
import { argsToTemplate } from '@storybook/angular';

export const WithBody: Story = {
  render: (args) => ({
    props: args,
    template: `<acme-card ${argsToTemplate(args)}><p>Body</p></acme-card>`,
  }),
};
```

## Component manifest (optional)

`storybook build` can write `manifests/ngcode.json`: the public API of each Angular component and the code of each story, for AI agents and tools such as mcpify. It is off by default. When it is off, the addon works as in 1.0.x.

```ts
// .storybook/main.ts
addons: [{ name: '@ng-nomads/storybook-addon-ngcode', options: { manifest: true } }],
// or in .storybook/preview.ts (read from the file at build time)
definePreview({ addons: [ngcode({ manifest: true })] });
```

`manifest: { tsconfig: 'tsconfig.lib.json' }` sets the tsconfig used to read types (default: `.storybook/tsconfig.json`, else `tsconfig.json`). The file is written through Storybook's manifest step, so `features.componentsManifest` must be on (the default in `@storybook/angular-vite`). In `storybook dev`, it is made only when `/manifests/ngcode.json` is asked for; the dev start does not slow down. The file never changes Storybook's own `manifests/components.json`.

The contract is [`manifest.schema.json`](manifest.schema.json) (in the package: `@ng-nomads/storybook-addon-ngcode/manifest.schema.json`). Each component has identity (`name`, `selectors`, `importPath`, `standalone`, `exportAs`, `description`, `deprecated`), `inputs`, `outputs`, `slots`, `queries` (template slots with their context type), `signals` and `states`. Each state has the story id, the literal `args`, and the `html` and `ts` that the panel shows. A value that is not a literal is marked `computed`, not guessed. Each object has `fieldSources`, which tells where each field came from. Read [docs/manifest/design.md](docs/manifest/design.md) for how it works and its limits.

What Storybook 11 already writes for Angular, from a real build of the demo ([files](docs/manifest/storybook-11-output/)): `manifests/components.json` is an index that points to a docgen file and a story-docs file per component.

| Topic | Storybook 11 `components.json` (Angular) | ngcode manifest |
| --- | --- | --- |
| Inputs | Public name, type, default, description, required. Sorted by name. | Also the property name of an alias, `input()` / `model()` / `@Input()`, the transform and the type after it. In definition order. |
| Outputs | `output()`, `@Output()` and `model()` change events. `outputFromObservable()` shows as a property. | All four kinds; a `model()` change event is marked for `[(name)]`. |
| `ng-content` slots | Not there. | Each selector in template order, with the HTML comment before it. |
| Template slots (`contentChild` `TemplateRef`) | A property of type `Signal<TemplateRef<any>>`. The context is lost. | The query, required or not, and the context type with its properties (`let-item`). |
| `exportAs` | Not there. | The names for `#ref="name"`. |
| Signals | Under "properties", with protected members and methods mixed in. | Public `signal()`, `computed()` and `linkedSignal()` only, with the value type. |
| Stories | A snippet per story in Storybook's own style. It also handles a render with `argsToTemplate`, with a warning when a snippet is not complete. | The same HTML and TS as the ngcode panel, the literal args, and `computed` with a reason when the code needs the browser. |
| Sources | Not recorded. | `fieldSources` on each object, and a JSON Schema. |

## Tabs on a docs page

The tabs are exported from `@ng-nomads/storybook-addon-ngcode/tabs` for custom docs pages built with React, for example under each embedded sample. They are a separate entry so that the main entry has no React code.

```ts
import React from 'react';
import type { CodeFiles } from '@ng-nomads/storybook-addon-ngcode';
import { CodeTabs } from '@ng-nomads/storybook-addon-ngcode/tabs';

const files: CodeFiles = { html: '<acme-button label="Save" />' };

React.createElement(CodeTabs, { code: files, collapsible: true, labels: { html: 'button.component.html' } });
```

With `collapsible: true` the code starts hidden; a tab opens it and the open tab closes it again.

## API

`parameters.code` and `parameters.docs.sampleCode` take a `CodeFiles` object or a function `(args) => CodeFiles`. `parameters.ngcode` takes `CodeFiles` plus the [options](#options), or a function `(args) => CodeFiles`.

| Name | Type | Meaning |
| --- | --- | --- |
| `CodeFiles.html` | `string` (optional) | Template. Shown on the HTML tab. |
| `CodeFiles.ts` | `string` (optional) | Component class. Shown on the TS tab. |
| `CodeFiles.scss` | `string` (optional) | Stylesheet. Shown on the SCSS tab. |
| `CodeTabs` props `code` | `CodeFiles` | The files to show. A tab shows only for a file that is set. |
| `CodeTabs` props `collapsible` | `boolean`, default `false` | Start with the code hidden. A tab opens it, and the open tab closes it. |
| `CodeTabs` props `labels` | `CodeLabels` (optional) | Tab labels that replace HTML, TS and SCSS. |

Exports of `@ng-nomads/storybook-addon-ngcode`:

| Export | Kind | Role |
| --- | --- | --- |
| default | function | The addon for a CSF Next preview: `definePreview({ addons: [ngcode()] })`. Takes `NgCodeAddonOptions`. |
| `NgCodeAddonOptions`, `NgCodeManifestOptions` | types | The addon options: `{ manifest?: boolean \| { tsconfig?: string } }`. |
| `storyCode`, `StoryInput`, `StoryCode` | function, types | The files and labels for one story, as the panel shows them. |
| `CodeFiles`, `CodeFile`, `CodeLabels`, `CodeParameter`, `NgCodeParameter`, `NgCodeOptions` | types | The contract of `parameters.code` and `parameters.ngcode`. |
| `ADDON_ID`, `PANEL_ID`, `PARAM_KEY`, `NGCODE_PARAM_KEY`, `CODE_TABS` | constants | Ids (`'ng-nomads/ngcode'`), the parameter keys (`'code'`, `'ngcode'`) and the tab list. |

Export of `@ng-nomads/storybook-addon-ngcode/tabs`: `CodeTabs` and `CodeTabsProps`, the React tabs with a copy button each.

Export of `@ng-nomads/storybook-addon-ngcode/preview`: `withCode`, the decorator. Storybook registers it for you.

## Moving from storybook-addon-code

1. `npm uninstall @ng-nomads/storybook-addon-code && npm install --save-dev @ng-nomads/storybook-addon-ngcode`
2. In `.storybook/main.ts`, rename `'@ng-nomads/storybook-addon-code'` to `'@ng-nomads/storybook-addon-ngcode'`.

Your stories need no change: `parameters.code`, `parameters.docs.sampleCode` and `parameters.docs.source.code` work as before. What changes:

- Angular stories without hand-written HTML or TS now get generated HTML and TS. Set `ngcode: { generate: false }` to keep only your own files.
- Angular tabs are named after the component, for example `button.component.html`.
- The addon id is `ng-nomads/ngcode`, so both addons can be installed side by side while you move. Remove the old one from `main.ts` when you are done, or you get two "Code" panels.
- `parameters.ngcode` is the new key; it wins over `parameters.code`.
- A custom docs page imports `CodeTabs` from `@ng-nomads/storybook-addon-ngcode/tabs`.
- A CSF Next preview (`definePreview`) can now list the addon: `addons: [ngcode()]`.

`@ng-nomads/storybook-addon-code` gets fixes until 2027-06-30. New features come only to this addon.

## Demo

[`demo/`](demo/) is a small Angular 22 workspace with Storybook 11 that uses the addon from this folder. It has stories with generated code, a render template and hand-written files. See [demo/README.md](demo/README.md).

## Contributing

Source and issues: [github.com/ng-nomads/storybook-addon-ngcode](https://github.com/ng-nomads/storybook-addon-ngcode). Build with `npm run build`. Type check with `npm run check`. Test with `npm test`. After `npm run build-storybook` in `demo/`, `npm run test:demo` also checks the demo manifest against the panel and the schema.

## Requirements

- Node 20 or later (development of this repository: Node 22.12 or later; CI uses Node 24).
- For the manifest: TypeScript 5.8 or later in the project (an optional peer; every Angular project has it).
- Storybook 11 and React 18 or 19 (the peer dependencies).
- For the Angular extras: Angular 21 or 22 with `@storybook/angular` or `@storybook/angular-vite` 11. These peers are optional.

## License

MIT
