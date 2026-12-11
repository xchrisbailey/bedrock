# Stack: JavaScript and TypeScript

## Linting and formatting: Oxlint + Oxfmt

- Lint with **Oxlint** using **`@cloudflare/oxlint-config`** and format with **Oxfmt**. Don't add ESLint, Prettier, Biome or their plugins. If a project has them, migrate (`oxfmt --migrate prettier`) and remove them in a separate, clearly labelled change.
- Setup if missing:
  - Install: `npm install -D @cloudflare/oxlint-config oxlint@^1.94.0 tsrs@^7.1.0-beta.tsrs2 oxfmt`. Use the project's package manager. `tsrs` is the type-aware backend the preset needs.
  - Copy from Bedrock's `templates/js/`: `oxlint.config.ts`, `.oxfmtrc.json`, and the scripts in `package.scripts.json` (`lint`, `lint:fix`, `fmt`, `fmt:check`, `typecheck`, `check`).
- The preset doesn't run the TypeScript compiler. Keep `tsc --noEmit` in `check`.
- Project-specific settings go **after** `...cloudflare` in `oxlint.config.ts`. When adding to a preset field such as `overrides`, spread the preset's value first.
- **Fix lint errors; don't silence them.** Don't loosen or turn off preset rules to make code pass. An `oxlint-disable` comment is allowed only for a single line, with the rule name and a reason (`// oxlint-disable-next-line no-console -- CLI entry point`). Allow `no-console` with a file override for real entry points only.
- Don't hand-format code or argue with Oxfmt; run `npm run fmt`. Keep formatting-only changes out of feature diffs unless the project was never formatted.

## Testing (JS/TS)

- Install `@anomaly/tear` as a dev dependency (plus `@anomaly/tear-cloudflare` for Workers, Durable Objects, D1 or KV).
- Write property tests with the adapter for the project's test runner (`@anomaly/tear/pbt/node`, `/vitest`, `/bun`, or `/jest`), and wire model tests (`*.tear.ts`) into a `test:tear` script (`tear test`, requires Bun on `PATH`).

## Before you finish (JS/TS)

- `npm run check` (using the project's package manager), the relevant tests, and any `test:tear` model tests pass.

## Never (JS/TS)

- Never add ESLint, Prettier or Biome, or loosen the Cloudflare Oxlint preset to get code to pass.
