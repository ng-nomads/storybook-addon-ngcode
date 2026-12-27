/**
 * Criteria 15 and 16: manifest.schema.json ships in the package, has the schema
 * version, and the manifests of the fixtures and of the demo build pass it.
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import Ajv2020 from 'ajv/dist/2020';
import { describe, expect, it } from 'vitest';

import { MANIFEST_SCHEMA_VERSION } from '../../src/manifest/manifest-types';
import { fixtureRun } from './fixture-manifest';

const ROOT = join(__dirname, '../..');
const schema = JSON.parse(readFileSync(join(ROOT, 'manifest.schema.json'), 'utf8'));
const validate = new Ajv2020({ allErrors: true, strict: true }).compile(schema);
const DEMO_MANIFEST = join(ROOT, 'demo/storybook-static/manifests/ngcode.json');
const REQUIRED = process.env['NGCODE_REQUIRE_DEMO'] === '1';

/** The schema errors as short lines, for a readable failure. */
function errorsOf(data: unknown): string[] {
  return validate(data) ? [] : (validate.errors ?? []).map((error) => `${error.instancePath} ${error.message}`);
}

describe('15. the schema is the public contract', () => {
  it('ships in the package and is exported', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
    expect(pkg.files).toContain('manifest.schema.json');
    expect(pkg.exports['./manifest.schema.json']).toBe('./manifest.schema.json');
    expect(pkg.exports['./preset']).toBe('./dist/node/preset.js');
  });

  it('has the same schema version as the code', () => {
    expect(schema.properties.schemaVersion.const).toBe(MANIFEST_SCHEMA_VERSION);
  });

  it('rejects a file with an unknown field or a computed state with code', async () => {
    const { manifest } = await fixtureRun();
    expect(errorsOf({ ...manifest, extra: 1 })).not.toEqual([]);
    const component = manifest!.components[0]!;
    const broken = { ...component, states: [{ ...component.states[3]!, html: '<x></x>' }] };
    expect(errorsOf({ ...manifest, components: [broken] })).not.toEqual([]);
  });
});

describe('16. real manifests pass the schema', () => {
  it('the fixture manifest passes', async () => {
    const { manifest } = await fixtureRun();
    expect(errorsOf(manifest)).toEqual([]);
  });

  it.skipIf(!REQUIRED && !existsSync(DEMO_MANIFEST))('the manifest of the demo build passes', () => {
    const manifest = JSON.parse(readFileSync(DEMO_MANIFEST, 'utf8'));
    expect(errorsOf(manifest)).toEqual([]);
    expect(manifest.components.map((component: { name: string }) => component.name)).toEqual([
      'ButtonComponent',
      'CardComponent',
      'ListComponent',
    ]);
  });
});
