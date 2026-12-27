# Storybook 11 output for Angular (reference)

These files are copied without change from a real build of the demo in `demo/`.
The README comparison uses them.

- Storybook 11.1.0, `@storybook/angular-vite` 11.1.0, Angular 22.3.4.
- Command: `npm run build-storybook` in `demo/`, with the default features. In
  `@storybook/angular-vite`, `componentsManifest` and `docgenServer` are on by default.
- In this mode, `manifests/components.json` is an index. Each component points
  (`$ref`) to `services/core/docgen/<id>.json` (the API) and
  `services/core/story-docs/<id>.json` (one snippet per story).

| File | Copied from |
| --- | --- |
| `components.json` | `storybook-static/manifests/components.json` |
| `docgen-card.json` | `storybook-static/services/core/docgen/card.json` |
| `docgen-list.json` | `storybook-static/services/core/docgen/list.json` |
| `story-docs-card.json` | `storybook-static/services/core/story-docs/card.json` |

The ngcode manifest of the same build is `storybook-static/manifests/ngcode.json`.
With the ngcode manifest on or off, these Storybook files are byte for byte the same.
