# Component manifest: success criteria

This file sets the criteria for the optional component manifest of
`@ng-nomads/storybook-addon-ngcode`, and for its use in mcpify and llmify.
The work is done when every criterion below is true and has evidence.

## Goal

An AI agent, or a person, gets the full public API of each Angular component in a
Storybook and working code for each state of the component, from one JSON file.
mcpify and llmify can use this file when it is there. Nothing changes when it is
not there.

## A. Optional and safe

1. The manifest is off by default. A Storybook that does not turn it on behaves
   exactly as in 1.0.x: the same panel, no new files, no new console output.
2. One option turns it on, in `main.ts` and in `definePreview`:
   `ngcode({ manifest: true })` or an options object (`manifest: { ... }`).
3. `storybook build` writes `manifests/ngcode.json` into the output folder.
   `storybook dev` does not slow down: a dev start with the manifest on takes at
   most 10% longer than with it off, on the demo.
4. The file never replaces or changes Storybook's own `manifests/components.json`.
   Both files are in the build output when both are on.
5. Non-Angular stories are left out of the manifest and give no error.
6. A failure to read one component gives a warning that names the component and
   the reason. The build does not fail. The other components are written.

## B. Content (per component)

Each criterion is checked on the demo components and on fixture components that
use every form listed.

7. **Identity:** class name, selector (element and attribute selectors), import
   path, standalone, `exportAs` names, description and `@deprecated` text.
8. **Inputs:** public name, property name when it is an alias, type, required,
   default value (`computed` when not a literal), declaration kind (`input()`,
   `input.required()`, `model()`, `@Input()`), transform, description.
9. **Outputs:** name, emitted type, declaration kind (`output()`,
   `outputFromObservable()`, `@Output()`), and the `model()` change event marked
   so that `[(name)]` two-way binding is known.
10. **Content projection:** every `ng-content` slot with its selector (`*`,
    `[slot=icon]`, `acme-card-header`), in template order, with a description when
    the source gives one.
11. **Template refs and template slots:** `exportAs` names for `#ref="name"`, and
    each `contentChild` / `contentChildren` / `@ContentChild` / `@ContentChildren`
    query for a `TemplateRef` or a directive, with its name, whether it is
    required, and the template context type (`let-row`) when the source gives it.
12. **Signals:** public `signal()`, `computed()` and `linkedSignal()` members that
    a parent can read through a template ref, with name and value type.
    Protected and private members are left out.
13. **States:** one entry per story: story id, name, args, and the HTML and TS
    that the ngcode panel shows for that story (the same text, byte for byte).
    An arg that is not a literal is marked `computed`, not guessed.
14. Each field records where it came from (compiled metadata, source, story), so
    that a consumer can rank sources.

## C. Format

15. A JSON Schema (`manifest.schema.json`) ships in the package and is the public
    contract. The file has `schemaVersion`. A field that changes meaning gives a
    new schema version.
16. The demo build output passes the schema in a test.
17. The README states what Storybook 11 already writes in
    `manifests/components.json` for Angular, what it does not have, and what the
    ngcode manifest adds. The comparison uses the real file from the demo
    build, not a guess.

## D. mcpify and llmify use it as an option

18. mcpify reads `manifests/ngcode.json` from each `--docs` folder (and from a
    shipped Storybook folder) when the file is there. Without the file, the output
    of `inspect`, `config` and every tool is the same as before (a test compares).
19. mcpify merges the manifest with its other sources by field priority. The
    compiled `.d.ts` metadata of the installed package stays the authority for the
    API (names, types, required). The manifest adds what the other sources do not
    have: states, template slots, signals, slot descriptions.
20. States become examples (`get_examples`), with HTML and TS. Template slots and
    signals show in `get_component`.
21. `mcpify inspect` reports the manifest as a source: found or not found, and the
    counts.
22. llmify gets the same data through mcpify, with no new llmify option. When the
    manifest is there, the skill files show the states and template slots. Without
    it, the llmify output is byte-identical to before (golden test).

## E. Quality and release

23. Code standard: at most 150 lines per file, at most 8 files per folder, short
    single-purpose functions, ASD-STE100 docs.
24. All existing tests pass. New tests cover each criterion in B, C and D.
25. Releases go through the tag pipeline only: ngcode 1.1.0, mcpify minor,
    llmify patch or minor. Each is checked on npm after release.
26. The landing pages and READMEs of mcpify and llmify say that the manifest is
    optional, how to turn it on in ngcode, and what it adds.
