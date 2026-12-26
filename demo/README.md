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
| Button / Hand Written | Files from `parameters.code`, as with storybook-addon-code. |
| Card / Custom Template | A `render` that returns a template with projected content: the panel shows that template. |
| Card / Generated With Content | Generated code with `parameters.ngcode.content`, shown on the screen and in the code. |

`.storybook/preview.ts` sets `ngcode.importPath` for every story and lists the addon in `definePreview({ addons: [ngcode()] })`.
