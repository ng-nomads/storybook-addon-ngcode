// Runs in a child Node process. It imports the JIT-compiled stories, reads the
// runtime `ɵcmp` of each component, and merges args and parameters with
// Storybook's own `combineParameters`. Prints JSON. Functions become markers.
import '@angular/compiler';
import { readdirSync, readFileSync } from 'node:fs';
import { basename, join } from 'node:path';
import { pathToFileURL } from 'node:url';

const [, , outDir, previewPath, previewApi, storiesJson] = process.argv;
const { combineParameters } = await import(previewApi);
const { ɵresolveComponentResources: resolveResources } = await import('@angular/core');
const FUNCTION = '__function__';

const files = readdirSync(outDir, { recursive: true, encoding: 'utf8' });
const byBase = (url) => join(outDir, files.find((name) => basename(name) === basename(url)));
const json = (value) => JSON.parse(JSON.stringify(value ?? null, (_, item) => (typeof item === 'function' ? FUNCTION : item)));

const preview = previewPath ? (await import(pathToFileURL(previewPath).href)).default : {};
const modules = {};
for (const file of JSON.parse(storiesJson)) modules[file] = await import(pathToFileURL(join(outDir, file)).href);
await resolveResources((url) => Promise.resolve(readFileSync(byBase(url), 'utf8')));

function metaOf(module) {
  if (module.default) return module.default;
  return Object.values(module).find((value) => value && value.meta)?.meta ?? {};
}

function cmpFacts(component) {
  const def = component?.ɵcmp;
  if (!def) return null;
  const inputs = Object.fromEntries(Object.entries(def.inputs).map(([key, raw]) => [key, Array.isArray(raw) ? [raw[0], raw[1], null] : raw]));
  return { name: component.name, def: { selectors: def.selectors, inputs, outputs: def.outputs, ngContentSelectors: def.ngContentSelectors ?? [] } };
}

function storyFacts(meta, story) {
  const input = typeof story === 'function' ? { render: story } : (story.input ?? story);
  const args = { ...preview.args, ...meta.args, ...input.args };
  const parameters = combineParameters(preview.parameters, meta.parameters, input.parameters);
  const render = input.render ?? meta.render ?? preview.render;
  const result = render ? render(args, { args }) : undefined;
  const template = typeof result?.template === 'string' ? result.template : undefined;
  return { args: json(args), parameters: json(parameters), template };
}

const output = {};
for (const [file, module] of Object.entries(modules)) {
  const meta = metaOf(module);
  const stories = {};
  for (const [name, story] of Object.entries(module)) {
    if (name === 'default' || name === '__namedExportsOrder' || !story) continue;
    stories[name] = storyFacts(meta, story);
  }
  output[file] = { component: cmpFacts(meta.component), stories };
}
process.stdout.write(JSON.stringify(output));
