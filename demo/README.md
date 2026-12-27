# Demo

A small Angular 22 workspace with Storybook 11 (`@storybook/angular-vite`) that uses the addon from the folder above. It is not part of the npm package.

## Run it

```sh
# In the repository root: build the addon.
npm ci && npm run build

# In demo/: install, with the addon copied from the root (not linked).
cd demo
npm install
npm run storybook        # http://localhost:6006
npm run build-storybook  # static site in demo/storybook-static
```

`demo/.npmrc` sets `install-links=true`, which copies the packed addon into `node_modules`. A link would make the addon resolve `storybook` from the root `node_modules`, a second copy next to the one of the demo. After a change to the addon, build it again and run `rm -rf node_modules/@ng-nomads && npm install`.

## What is in it

| Story | Shows |
| --- | --- |
| Button / Generated | HTML and TS made from the component: signal inputs, the `variant` alias of `kind`, the `clicked` output. |
| Button / Pressed | The `model()` input `pressed` (its `pressedChange` output) and the `@Input()` `size`. |
| Button / Hand Written | Files from `parameters.code`, as with storybook-addon-code. |
| Card / Custom Template | A `render` that builds its template with `argsToTemplate`. The manifest marks it `computed`. |
| Card / Generated With Content | Generated code with `parameters.ngcode.content`, shown on the screen and in the code. |
| Card / Slots And Footer | The `[slot=icon]`, `acme-card-header` and default slots, and the typed footer template (`contentChild`). |
| List / Default, Selected, Empty | `input.required()`, `model()`, an alias with a transform (`limit`), `@Input()`, `output()` and `outputFromObservable()`. |
| List / With Action | An arg that is not a literal (`fn()`); the code does not use it, so the state has code. |
| List / Item Template | A typed item template: `let-item`, `let-index`, `let-selected`. |

`.storybook/preview.ts` sets `ngcode.importPath` for every story and lists the addon in `definePreview({ addons: [ngcode()] })`.

`.storybook/main.ts` turns on the component manifest (`options: { manifest: true }`). `npm run build-storybook` then writes `storybook-static/manifests/ngcode.json` next to Storybook's own `manifests/components.json`. The components also show `exportAs`, public `computed()`, `signal()` and `linkedSignal()` members, and `contentChild` template queries with a context type.
