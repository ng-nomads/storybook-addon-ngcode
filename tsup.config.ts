import { readFileSync } from 'node:fs';

import { defineConfig } from 'tsup';

const { version } = JSON.parse(readFileSync('./package.json', 'utf8')) as { version: string };

export default defineConfig([
  {
    entry: ['src/index.ts', 'src/manager.ts', 'src/preview.ts', 'src/tabs.ts'],
    format: ['esm'],
    dts: true,
    // The Node build below owns dist/node; both builds run at the same time.
    clean: ['!node/**'],
    target: 'es2020',
    platform: 'browser',
    external: ['react', 'react-dom', 'storybook', /^storybook\//, '@storybook/icons'],
  },
  {
    // The Node preset. The manifest code is a separate chunk, loaded only when the option is on.
    entry: ['src/preset.ts'],
    format: ['esm'],
    dts: false,
    clean: true,
    target: 'node20',
    platform: 'node',
    splitting: true,
    outDir: 'dist/node',
    external: ['storybook', /^storybook\//, 'typescript'],
    define: { __NGCODE_VERSION__: JSON.stringify(version) },
  },
]);
