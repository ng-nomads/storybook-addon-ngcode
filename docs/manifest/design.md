# Component manifest: design

This file tells how `manifests/ngcode.json` is made, and why.

## The problem

The ngcode panel reads `ɵcmp`, the compiled definition of the component, in the
browser. `storybook build` runs in Node. There is no browser and no `ɵcmp` at that
time. The manifest must still give the same code as the panel (criterion 13).

## Where the file is written

Storybook 11 calls the preset hook `experimental_manifests` with the story index
entries. It writes each key of the result to `manifests/<key>.json`. The addon
adds the key `ngcode`, so Storybook writes `manifests/ngcode.json`.

- The hook keeps every key that it gets. `components` stays the same object.
- In `storybook dev`, Storybook calls the hook only when a client asks for
  `/manifests/ngcode.json`. The dev start does no manifest work.
- Storybook calls the hook only when `features.componentsManifest` is on. It is
  on by default in `@storybook/angular-vite`.

Other hooks were checked in `node_modules/storybook` and rejected:

| Option | Why not |
| --- | --- |
| `experimental_indexers` | Runs on dev start too, and it cannot write files. |
| `staticDirs` | Copies files; it cannot make them. |
| A Vite plugin (`viteFinal`) | Works only with the Vite builder. It is a second way to write files next to the one that Storybook has. |

## How the content is read

The manifest is read from source, with the TypeScript compiler API of the project:

1. One TypeScript program for the stories files, the preview file and the `.d.ts`
   files of the tsconfig. The type checker follows `component: X` through imports,
   aliases and barrel files to the class.
2. The class: the `@Component` decorator, the members, the base classes, JSDoc,
   and the types from the checker. The template (inline or `templateUrl`) gives
   the `ng-content` slots.
3. The CSF files and the preview file: args, parameters and render functions,
   read as literals. A value that is not a literal is marked `computed`.
4. The code of each state: the static data becomes the same `ComponentInfo` that
   the panel reads from `ɵcmp`. Then the panel function `angularStoryCode` makes the
   HTML and TS. There is no second generator.

Why not the compiled `.d.ts` metadata (`static ɵcmp: ɵɵComponentDeclaration<...>`)?
A Storybook shows source components, not a built package. The `.d.ts` file does
not exist at build time, and it has no descriptions, defaults, slots or template
context types. mcpify already reads the `.d.ts` of the installed package and stays
the authority for the API (criterion 19). A component from a `.d.ts` file gives a
warning and is left out.

## Same order as `ɵcmp`

The generated template lists inputs and outputs in the order of `ɵcmp`. This order
was checked with Angular 22 in JIT and AOT mode: the `inputs` and `outputs` arrays
of the decorator first, then the class members in order (a `model()` gives its
`Change` output at its place), then the members of the base classes.

## Proof

- `test/manifest/panel-equivalence.test.ts` compiles the fixtures and the demo with
  Angular's JIT pipeline (as Storybook does), reads the real `ɵcmp`, merges args with
  Storybook's own `combineParameters`, runs the panel functions, and compares the
  text with the manifest. It needs `demo/node_modules`.
- A check in Chrome on the built demo: for each state with code, the panel payload
  of the running Storybook was the same text as the manifest.

## Limits

- A `render` function that builds its template at run time gives `computed`.
- Storybook can change an arg at run time to the type of its argType
  (`mapArgsToTypes`, `mapping`). The manifest uses the args as written.
- The `args`, `parameters` and `render` of the preview file are read only when
  they are literals, the same as in the stories files.
- When `features.componentsManifest` is off, Storybook does not call the hook and
  no file is written. No warning is given in that case.
