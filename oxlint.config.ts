import cloudflare from '@cloudflare/oxlint-config';
import { defineConfig } from 'oxlint';

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: [...cloudflare.ignorePatterns, 'dist/**', 'swift/**', 'rust/**', 'templates/**'],
  overrides: [
    {
      // The build is a CLI entry point; it reports known contrast gaps.
      files: ['design/build/build.ts'],
      rules: { 'no-console': 'off' },
    },
  ],
});
