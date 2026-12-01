// Oxlint for JS/TS projects outside Vite+ and Rat Stack (rules/AGENTS.md, A5).
import cloudflare from "@cloudflare/oxlint-config";
import { defineConfig } from "oxlint";

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  ignorePatterns: cloudflare.ignorePatterns,
  // Project settings go below, after the preset.
  overrides: [
    {
      // React: allow async event handlers in JSX attributes; catch rejections in the handler.
      files: ["**/*.tsx", "**/*.jsx"],
      rules: {
        "typescript/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }],
      },
    },
  ],
});
