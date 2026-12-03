# Platform: JavaScript and TypeScript

## A5. JavaScript / TypeScript: Oxlint + Oxfmt

- Every JS/TS project lints with **Oxlint** and formats with **Oxfmt**. Outside Rat Stack, Oxlint uses **`@cloudflare/oxlint-config`**; Rat Stack keeps its own preset (A3). Don't add ESLint, Prettier, Biome or their plugins. If a project has them, migrate (`oxfmt --migrate prettier`) and remove them in a separate, clearly labelled change.
- Setup for a project without Vite+ or Rat Stack (Node scripts, CLIs, Workers), if missing:
  - Install: `npm install -D @cloudflare/oxlint-config oxlint@^1.94.0 tsrs@^7.1.0-beta.tsrs2 oxfmt`. Use the project's package manager. `tsrs` is the type-aware backend the preset needs.
  - Copy from Bedrock's `templates/js/`: `oxlint.config.ts` (the Cloudflare preset plus the React override for async JSX handlers), `.oxfmtrc.json`, and the scripts in `package.scripts.json` (`lint`, `lint:fix`, `fmt`, `fmt:check`, `typecheck`, `check`).
- In Vite+ projects, install `@cloudflare/oxlint-config` and configure it in `vite.config.ts` instead (A3). `vp check` replaces the `lint`, `fmt` and `typecheck` scripts.
- The preset doesn't run the TypeScript compiler. Keep `tsc --noEmit` in `check`, or set `typeAware` and `typeCheck` under `lint.options` in Vite+.
- Project-specific settings go **after** `...cloudflare` (in `oxlint.config.ts` or `vite.config.ts`). When adding to a preset field such as `overrides`, spread the preset's value first.
- **Fix lint errors; don't silence them.** Don't loosen or turn off preset rules to make code pass. An `oxlint-disable` comment is allowed only for a single line, with the rule name and a reason (`// oxlint-disable-next-line no-console -- CLI entry point`). Allow `no-console` with a file override for real entry points only.
- Don't hand-format code or argue with Oxfmt; run the formatter (`npm run fmt`, `vp fmt` or `pnpm fix`). Keep formatting-only changes out of feature diffs unless the project was never formatted.

## A7. Web and Expo: Emil Kowalski's design skills

- Every web project (Vite+, Rat Stack, Electron) and every Expo / React Native project uses Emil Kowalski's skills (https://github.com/emilkowalski/skills).
- If they aren't installed, install them at **project scope** so they're committed with the repo: `npx skills@latest add emilkowalski/skills`. Install the whole set. If `npx` is missing, stop and ask.
- Use them for motion and interaction craft:
  - `emil-design-eng` is the base skill.
  - `animate` for web motion; `animate-expo` for React Native and Expo.
  - `gestures` for drag, swipe and sheets, and `choreograph` for multi-element motion.
  - `mobile-native` for web apps used on phones.
  - `ask-emil` when unsure which skill fits.
- **Before finishing UI work:**
  - Run `review-animations` on any motion you added or changed.
  - Run `break-ui` on new screens: long text, empty lists, huge counts.
- **At the end of a session with design corrections,** run `learn-taste`. It writes the project's `DESIGN.md`. If a correction should apply to every project, such as a token, colour or type change, say so in your summary so it can go into Bedrock.
- **Precedence:**
  - Emil's skills decide motion: easing, duration, choreography, gestures, performance. They override B3's default timings.
  - Bedrock's design tokens decide colours, type, spacing and radius.
  - Component libraries are fixed by these rules: ui-sdk on the web, Effect UI in Rat Stack, native controls in SwiftUI. Use `pick-ui-library` only for a need those don't cover, such as toasts, and ask Chris before adding the library it recommends.
  - When Emil's skills and Bedrock's design rules conflict, mention it in your summary.

## Before you finish (JS/TS)

- The project's gate passes. Vite+: `vp check` and `vp test`. Rat Stack: `pnpm turbo run check test build --summarize`. Otherwise: `npm run check` and the relevant tests.
- Web and Expo UI: `review-animations` and `break-ui` are done where A7 asks for them.

## Never (JS/TS)

- Never add ESLint, Prettier or Biome, or loosen the Oxlint preset (Cloudflare's or Rat Stack's) to get code to pass.
- Never add a UI library suggested by `pick-ui-library` without asking Chris.
