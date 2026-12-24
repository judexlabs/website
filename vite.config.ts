import path from 'node:path';
import landminesAll from '@interfere/landmines/configs/all.json' with { type: 'json' };
import { defineConfig, type UserConfig } from 'vite-plus';

const ignorePatterns = ['dist/**', '.astro/**', '.wrangler/**', '.superpowers/**', '**/*.astro'];

export default defineConfig({
  fmt: {
    singleQuote: true,
    semi: true,
    sortPackageJson: true,
    ignorePatterns: [...ignorePatterns, 'src/data/upstream/*.json'],
  },
  lint: {
    extends: [landminesAll as NonNullable<UserConfig['lint']>],
    jsPlugins: [{ name: 'vite-plus', specifier: 'vite-plus/oxlint-plugin' }],
    options: {
      typeAware: true,
      typeCheck: true,
    },
    rules: {
      'landmines/package-scripts': ['warn', { names: ['prepack', 'check'] }],
      'vite-plus/prefer-vite-plus-imports': 'error',
    },
    overrides: [
      {
        files: ['src/test/site-contracts.test.ts', 'src/test/upstream-parity.test.ts'],
        rules: {
          'landmines/test-dir-only-cross-functional': 'off',
        },
      },
      {
        files: ['src/components/showcase/fixtures.ts'],
        rules: {
          'landmines/test-file-names': 'off',
        },
      },
      {
        files: ['src/scripts/*.ts'],
        rules: {
          'landmines/no-scripts-directory': 'off',
        },
      },
    ],
    ignorePatterns,
  },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}', 'tools/sync-upstream/**/*.test.ts'],
    alias: {
      '@': path.resolve(import.meta.dirname, 'src'),
    },
  },
});
