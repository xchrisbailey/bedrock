// Vite+ config with Bedrock's lint and format setup (rules/AGENTS.md, A3 and A5).
// Lint and format settings live here; nested lint config files are ignored.
import cloudflare from '@cloudflare/oxlint-config/vite-plus';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';

// TanStack Start app? Add its Vite plugin before react() (see the Start docs for the current import path).

export default defineConfig({
  plugins: [react(), tailwindcss()],

  lint: {
    extends: [cloudflare],
    env: cloudflare.env,
    ignorePatterns: cloudflare.ignorePatterns,
    options: {
      // The preset doesn't run the TypeScript compiler; let `vp check` do it.
      typeAware: true,
      typeCheck: true,
    },
    overrides: [
      {
        // React: allow async event handlers in JSX attributes; catch rejections in the handler.
        files: ['**/*.tsx', '**/*.jsx'],
        rules: {
          'typescript/no-misused-promises': ['error', { checksVoidReturn: { attributes: false } }],
        },
      },
    ],
  },
  fmt: {},
});
