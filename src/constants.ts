/**
 * Shared ids and types. The preview side emits the files of the current story over the
 * channel, the manager panel shows them, and a docs page can reuse the same tabs.
 */

export const ADDON_ID = 'ng-nomads/ngcode';
export const PANEL_ID = `${ADDON_ID}/panel`;
/** The parameter key of the first addon. Still read, so old stories keep working. */
export const PARAM_KEY = 'code';
/** The new parameter key. It wins over `code` when both set the same file. */
export const NGCODE_PARAM_KEY = 'ngcode';

export const EVENTS = {
  /** Preview → manager: the files of one story, sent on each render and on request. */
  CODE: `${ADDON_ID}/code`,
  /** Manager → preview: asks for the files of one story, e.g. after the panel mounts. */
  REQUEST: `${ADDON_ID}/request`,
} as const;

/** The files shown for one story. Any subset; tabs appear only for the files present. */
export interface CodeFiles {
  html?: string;
  ts?: string;
  scss?: string;
}

export type CodeFile = keyof CodeFiles;

/** A tab label for each file, for example `button.component.html`. */
export type CodeLabels = Partial<Record<CodeFile, string>>;

/** `parameters.code`: the files, or a function of the story args for live samples. */
export type CodeParameter = CodeFiles | ((args: Record<string, unknown>) => CodeFiles);

/** The options of `parameters.ngcode` that are not files. All are optional. */
export interface NgCodeOptions {
  /** The module path in the generated TS import, for example `'@acme/ui'`. */
  importPath?: string;
  /** The component class name, when the build changes class names. */
  componentName?: string;
  /** HTML put between the tags of the generated template (content projection). */
  content?: string | ((args: Record<string, unknown>) => string);
  /** Set to false to show only hand-written files. Default true. */
  generate?: boolean;
}

/** `parameters.ngcode`: files and options, or a function of the args that gives the files. */
export type NgCodeParameter =
  | (CodeFiles & NgCodeOptions)
  | ((args: Record<string, unknown>) => CodeFiles);

/** The manifest options. Read at build time by the preset (see `src/manifest/options.ts`). */
export interface NgCodeManifestOptions {
  /** The tsconfig file used to read the component types, relative to the project root. */
  tsconfig?: string;
}

/**
 * The addon options, in `main.ts` (`{ name, options }`) or in
 * `definePreview({ addons: [ngcode({ ... })] })`. All are optional.
 */
export interface NgCodeAddonOptions {
  /** Writes `manifests/ngcode.json` on `storybook build`. Default: off. */
  manifest?: boolean | NgCodeManifestOptions;
}

export interface CodePayload {
  storyId: string;
  code: CodeFiles | null;
  labels?: CodeLabels;
}

/** The tabs in display order, with the highlighter grammar of each (css stands in for scss). */
export const CODE_TABS: {
  file: CodeFile;
  label: string;
  language: 'html' | 'typescript' | 'css';
}[] = [
  { file: 'html', label: 'HTML', language: 'html' },
  { file: 'ts', label: 'TS', language: 'typescript' },
  { file: 'scss', label: 'SCSS', language: 'css' },
];
