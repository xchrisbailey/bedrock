# Bedrock: agent guide

Bedrock holds Chris's project rules (`rules/`), the design system (`design/`: tokens, build and checks; generated code in `dist/`, `swift/` and `rust/`), and config templates (`templates/`).

## If you were pointed here from another project

Set the project up from Bedrock — **only for the stack being used**:

1. **Identify or choose the stack.**
   - An existing project keeps its stack; don't migrate it unasked.
   - **Web:** a new web project starts from **Vite+** (https://viteplus.dev) — React, TanStack (use TanStack Start for SSR or server functions), ui-sdk, and Bedrock design.
   - **GUIs (desktop / cross-platform) and iOS apps:** choose between **Swift / SwiftUI** (native Apple UI, Liquid Glass, watchOS/visionOS, deepest Apple SDK integration) and **Rune** (https://github.com/anomalyco/rune — Rust, GPU-rendered, cross-platform across macOS, Windows, Linux, iOS, Android and web, with headless PNG/tree verification). Say which fits and why in one or two sentences, and ask Chris before scaffolding if it isn't clear.

2. **Build the project's `AGENTS.md` for ONLY its stack.** Concatenate the matching files in order, then end with a `## Project` section. Never include rule files for stacks the project doesn't use.

   | Project stack                                         | Files to concatenate (in order)                                    |
   | ----------------------------------------------------- | ------------------------------------------------------------------ |
   | **Swift / SwiftUI**                                   | `rules/core.md`, `rules/design.md`, `rules/swift.md`               |
   | **Rune** (Rust GUI, desktop, iOS)                     | `rules/core.md`, `rules/design.md`, `rules/rune.md`                |
   | **Vite+ web** (React, TanStack, Electron)             | `rules/core.md`, `rules/design.md`, `rules/vite-plus.md`           |
   | **Expo / React Native**                               | `rules/core.md`, `rules/design.md`, `rules/js.md`, `rules/expo.md` |
   | **Plain JS / TS** (Node, CLI, Worker, library, no UI) | `rules/core.md`, `rules/js.md`                                     |
   - Multi-stack repos: include `rules/core.md`, `rules/design.md` (if any part has a UI), and only the stack files that apply.
   - Existing `AGENTS.md`: replace everything above its `## Project` section and keep `## Project` intact.
   - Make sure `CLAUDE.md` contains the line `@AGENTS.md`.

3. **Workflow & testing.** Run `/setup-matt-pocock-skills` once in the repo, asking Chris the tracker questions. Add `.tear-failures/` to `.gitignore` for `tear` property and model tests.
4. **Stack setup** (run only the one that matches the project's stack):
   - **Vite+ web:** scaffold with `vp create` (or `npm create vite-plus@latest`; use TanStack Start if it needs SSR or server functions). Copy `templates/vite-plus/vite.config.ts` and install `@cloudflare/oxlint-config`. Run `npm i github:xchrisbailey/bedrock` (with the project's package manager), import `bedrock/design.css` and `bedrock/design.tailwind.css`, install `@ui-sdk/react` and `@ui-sdk/core`, and install Emil Kowalski's skills (plus Hallmark for websites).
   - **Swift / SwiftUI:** install the SwiftUI Pro skill, add Bedrock as a Swift package dependency (`https://github.com/xchrisbailey/bedrock`), and use the `Bedrock` library.
   - **Rune (Rust GUI / iOS):** pin Rune (`https://github.com/anomalyco/rune`) to a git revision in `Cargo.toml`, add `bedrock = { git = "https://github.com/xchrisbailey/bedrock" }`, and map Bedrock's tokens into the app's Rune theme / `rune-kit` schema.
   - **Expo / React Native:** install Oxlint/Oxfmt and copy `templates/js/*`, run `npm i github:xchrisbailey/bedrock` and import from `bedrock/tokens`, and install Emil Kowalski's skills.
   - **Plain JS / TS:** install Oxlint/Oxfmt and copy `templates/js/*`.
5. **Font (UI projects only).** Ask Chris for Geist or Katagami, record it in `## Project` as `Font: geist` or `Font: katagami`, and set it up per the stack's rules.
6. Report what you set up and anything that needs Chris, such as a blocked install.

Then follow the project's `AGENTS.md`.

## If you're changing Bedrock

- Sources of truth:
  - `design/tokens/*.json`: semantic colours (`semantic.json`), spacing, radius, fonts and type, in W3C DTCG format. See `design/README.md`.
  - `design/tokens/palette.json`: the ramps. The 10 source ramps are sampled values; never regenerate or adjust them. The 7 extended hues come from `design/scripts/palette.py`.
  - `design/contrast.json`: the contrast pairs every build checks.
  - `rules/core.md`: general rules every project gets (dependencies, workflow, `tear` testing, finish gate); `rules/design.md`: Bedrock design rules for UI projects; `rules/swift.md`, `rune.md`, `vite-plus.md`, `expo.md` and `js.md`: self-contained stack rules, added only for the stack being used.
  - `templates/`: the config templates.
- `dist/`, `swift/Sources/Bedrock/Generated/` and `rust/src/generated.rs` are generated. Never edit them by hand. Run `npm run build`: it checks contrast first and stops if a pair drops below its minimum. Commit the generated files together with the source change; CI fails if they're out of sync.
- Run `npm run palette` only when changing extended hues (it needs Python 3).
- A new semantic colour needs light and dark values, a `$description`, and an entry in `design/contrast.json` if it carries text or must stand out against `bg`.
- Changing a Compose output (`design/build/formats`) needs the Android compile to pass: `cd android && ./gradlew compileReleaseKotlin` (JDK 17 and an Android SDK). Changing the Rust output (`design/build/formats/rust.ts`) needs `cargo test` to pass. CI runs both on every PR.
- Before finishing: `npm run check` and `npm run build:check`.
- Keep the rules short and imperative. Every rule should be checkable. Keep each stack file self-contained — never put rules or exceptions for one stack in another stack's file.
