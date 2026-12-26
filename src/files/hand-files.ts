/**
 * Reads the hand-written files of a story from its parameters: `parameters.ngcode`,
 * else `parameters.code`, else the older docs keys. This part works for every framework.
 */
import {
  type CodeFiles,
  type CodeParameter,
  NGCODE_PARAM_KEY,
  type NgCodeOptions,
  type NgCodeParameter,
  PARAM_KEY,
} from '../constants';

type Args = Record<string, unknown>;
type Parameters = Record<string, any>;

const FILE_KEYS = ['html', 'ts', 'scss'] as const;

/** Only the file keys of `value` that hold a non-empty string. */
export function pickFiles(value: unknown): CodeFiles {
  const files: CodeFiles = {};
  if (!value || typeof value !== 'object') return files;
  for (const key of FILE_KEYS) {
    const text = (value as CodeFiles)[key];
    if (typeof text === 'string' && text.trim()) files[key] = text;
  }
  return files;
}

/** True when `files` holds at least one file. */
export function hasFiles(files: CodeFiles | null | undefined): files is CodeFiles {
  return !!files && FILE_KEYS.some((key) => !!files[key]);
}

/**
 * The files the first addon showed: `parameters.code`, else `docs.sampleCode`,
 * else `docs.source.code` as HTML. Kept as it was, so old stories do not change.
 */
export function legacyFiles(parameters: Parameters, args: Args): CodeFiles | null {
  const sample: CodeParameter | undefined = parameters[PARAM_KEY] ?? parameters['docs']?.sampleCode;
  if (typeof sample === 'function') return sample(args);
  if (sample) return sample;
  const html = parameters['docs']?.source?.code;
  return typeof html === 'string' && html.trim() ? { html } : null;
}

/** The files of `parameters.ngcode`. A function gets the args; an object gives its file keys. */
export function ngcodeFiles(parameters: Parameters, args: Args): CodeFiles {
  const value: NgCodeParameter | undefined = parameters[NGCODE_PARAM_KEY];
  if (typeof value === 'function') return pickFiles(value(args));
  return pickFiles(value);
}

/** The options of `parameters.ngcode`. A function form has no options. */
export function ngcodeOptions(parameters: Parameters): NgCodeOptions {
  const value = parameters[NGCODE_PARAM_KEY];
  return value && typeof value === 'object' ? (value as NgCodeOptions) : {};
}

/** The hand-written files: those of `ngcode` when it has any, else the legacy files. */
export function handFiles(parameters: Parameters, args: Args): CodeFiles | null {
  const ngcode = ngcodeFiles(parameters, args);
  return hasFiles(ngcode) ? ngcode : legacyFiles(parameters, args);
}
