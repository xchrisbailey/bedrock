# Bedrock: agent guide

Bedrock holds Chris's project rules (`rules/AGENTS.md`), the design system (`design/`: tokens, build and checks; generated code in `dist/` and `swift/`), and config templates (`templates/`).

## If you were pointed here from another project

Set the project up from Bedrock:

1. **Rules.** Build the project's `AGENTS.md` from `rules/AGENTS.md` (the core, up to its `## Project`) followed by each platform file that applies, in this order: `rules/swift.md`, `rules/web.md`, `rules/expo.md`, `rules/js.md` (web and Expo projects add `js.md` too). Leave out platform files that don't apply.
   - If the project already has one, replace everything above its `## Project` section and keep that section as it is.
   - Make sure `CLAUDE.md` contains the line `@AGENTS.md`.
2. **Workflow.** Run `/setup-matt-pocock-skills` once in the repo, asking Chris the tracker questions (rules section A2).
3. **New web project.** Choose Rat Stack or Vite+ (rules section A3) and scaffold it. On Vite+, an app that needs SSR or server functions uses TanStack Start, and TanStack libraries are the default throughout (rules section A4).
4. **JS/TS tooling.** Vite+: copy `templates/vite-plus/vite.config.ts`. Rat Stack: keep its own. Anything else: install the tools and copy `templates/js/*` (rules section A5).
5. **SwiftUI projects.** Install the SwiftUI Pro skill (rules section A6). Add Bedrock as a Swift package dependency (the repo URL; `Package.swift` is at the root) and use the `Bedrock` library.
6. **Web and Expo projects.** Install Emil Kowalski's skills (rules section A7). For designing websites, install Hallmark (rules section A8).
7. **Design tokens for web and Expo.** Run `npm i github:xchrisbailey/bedrock` with the project's package manager.
   - Web: import `bedrock/design.css` and `bedrock/design.tailwind.css`, then install ui-sdk (rules section B4). In Rat Stack, set its CSS tokens from Bedrock's design tokens instead.
   - Expo: import from `bedrock/tokens` (rules section B5).
8. **Font (new projects).** Ask Chris for Geist or Katagami, record it in `## Project`, and set it up (rules section B2).
9. Do only the steps that apply. Report what you set up and anything that needs Chris, such as a blocked install.

Then follow the project's `AGENTS.md`.

## If you're changing Bedrock

- Sources of truth:
  - `design/tokens/*.json`: semantic colours (`semantic.json`), spacing, radius, fonts and type, in W3C DTCG format. See `design/README.md`.
  - `design/tokens/palette.json`: the ramps. The 10 source ramps are sampled values; never regenerate or adjust them. The 7 extended hues come from `design/scripts/palette.py`.
  - `design/contrast.json`: the contrast pairs every build checks.
  - `rules/AGENTS.md`: the core rules every project gets; `rules/swift.md`, `web.md`, `expo.md` and `js.md`: the platform rules, added only where they apply.
  - `templates/`: the config templates.
- `dist/` and `swift/Sources/Bedrock/Generated/` are generated. Never edit them by hand. Run `npm run build`: it checks contrast first and stops if a pair drops below its minimum. Commit the generated files together with the source change; CI fails if they're out of sync.
- Run `npm run palette` only when changing extended hues (it needs Python 3).
- A new semantic colour needs light and dark values, a `$description`, and an entry in `design/contrast.json` if it carries text or must stand out against `bg`.
- Changing a Compose output (`design/build/formats`) needs the Android compile to pass: `cd android && ./gradlew compileReleaseKotlin` (JDK 17 and an Android SDK). CI runs it on every PR.
- Before finishing: `npm run check` and `npm run build:check`.
- Keep the rules short and imperative. Every rule should be checkable. A rule for one platform goes in that platform's file, so other projects don't carry it.
