# Bedrock

Chris's foundation for every project: rules and workflow for coding agents, config templates, and the design system (quiet paper neutrals, one confident indigo, and a few warm signals). Every project points at this one repo.

- **[`rules/`](rules)**: the rules for coding agents, split so every project gets an `AGENTS.md` covering only its stack. [`core.md`](rules/core.md) is the general core (dependencies, workflow, `tear` property and model testing, finish gate) and [`design.md`](rules/design.md) adds Bedrock's tokens, fonts and look for UI projects. Each stack file is self-contained: [`swift.md`](rules/swift.md) (SwiftUI Pro, native controls, Liquid Glass, watchOS), [`rune.md`](rules/rune.md) (Rune Rust GUI and iOS, Cargo/clippy, headless verification, `tear-pbt`/`tear-host`), [`vite-plus.md`](rules/vite-plus.md) (Vite+, Oxlint/Oxfmt, TanStack, Hallmark, ui-sdk, Emil Kowalski's skills), [`expo.md`](rules/expo.md) (Expo, `bedrock/tokens`, Emil Kowalski's skills), and [`js.md`](rules/js.md) (standalone Oxlint + Oxfmt for Node, CLIs, Workers, libraries and Expo).
- **`design/`**: the design tokens and the build that generates code for each platform.
- **`templates/`**: config files projects copy in, such as `oxlint.config.ts` and `.oxfmtrc.json`.

## Point an agent at it

In any project, tell the agent:

> Set this project up from github.com/xchrisbailey/bedrock: follow the "pointed here from another project" steps in its AGENTS.md.

The agent picks or detects the project's stack, builds `AGENTS.md` from only the rule files for that stack (with `@AGENTS.md` in `CLAUDE.md`), and runs the setup steps that apply. Project-specific rules go in the `## Project` section at the bottom of that file, which is kept when the rules are updated. [`AGENTS.md`](AGENTS.md) is also the guide for agents changing Bedrock itself.

## Design tokens

The tokens in [`design/tokens`](design/tokens) are the source of truth. `npm run build` turns them into CSS, a Tailwind v4 theme, typed JS for React and React Native, a Swift package, a Rust crate (for Rune and other Rust UIs), Jetpack Compose tokens and a W3C DTCG export. The generated files are committed, so projects consume Bedrock straight from git with no build step.

The design itself (principles, palette, type, components) is documented in the **Bedrock Design** design-system artifact.

## Repo layout

```
AGENTS.md          Guide for agents: setting up a project, or changing Bedrock
design/
  tokens/          Source of truth (W3C DTCG JSON). Edit these.
  contrast.json    Contrast pairs checked on every build
  build/           Style Dictionary build: model.ts + one format per output
  scripts/         palette.py: generates the extended hues
  test/            Contrast and Tailwind checks
dist/              Generated: web, Android and DTCG outputs
swift/Sources/Bedrock/
  Generated/       Generated: Palette, Colors, Space, Radius, type styles
  *.swift          Hand-written SwiftUI helpers (.bedrockType, .bedrockFontSet)
Package.swift      Swift package "Bedrock"
rust/src/
  generated.rs     Generated: palette, Colors, LIGHT/DARK, space, radius, type_styles, fonts
  lib.rs           Hand-written Rust types (Rgba, TypeStyle, FontSet)
Cargo.toml         Rust crate "bedrock"
rules/             Agent rules: core.md, design.md, and per-stack files (swift, rune, vite-plus, expo, js)
templates/         Lint and format config to copy into projects
```

## Outputs

| File                            | For                                                | What it is                                                                                                                                                                                                                                                                                                                            |
| ------------------------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `dist/web/design.css`           | Any web project                                    | Every token as a `--bedrock-*` variable. Light by default, dark via `data-color-scheme="dark"` or the OS setting. Font sets via `data-font`.                                                                                                                                                                                          |
| `dist/web/design.tailwind.css`  | Tailwind v4                                        | `@theme` mapping utilities to the variables: `bg-bg`, `text-text-muted`, `rounded-md`, `text-body`. Tailwind's default palette is removed.                                                                                                                                                                                            |
| `dist/web/tokens.js` + `.d.ts`  | React, React Native, Expo                          | `palette`, `themes.light/dark`, `color` (CSS-variable refs), `cssVars`, `space`, `radius`, `type`, `fonts`, all with literal types.                                                                                                                                                                                                   |
| `swift/Sources/Bedrock/`        | SwiftUI (iOS 16+, macOS 13+, watchOS 9+, visionOS) | `Palette` (with `Palette.ramp(.teal)[600]`), `Colors` (dynamic light/dark; always dark on watchOS, with a true-black `bg`), `Color.bedrockAdaptive(light:dark:watchOS:)`, `Space`, `Radius`, `TypeStyle` (with `.numeric`), `FontSet` (with `.monoOnly`), `.bedrockType(_:)`, `Font.bedrock(_:fontSet:bold:)`, `.bedrockFontSet(_:)`. |
| `rust/src/`                     | Rust / Rune (desktop, iOS, Android, web)           | Zero-dependency `bedrock` crate: `Rgba`, `palette::*`, `Colors` (`LIGHT`, `DARK`, `Colors::for_scheme(dark)`), `space::*`, `radius::*`, `type_styles::*`, `fonts::GEIST` / `KATAGAMI`.                                                                                                                                                |
| `dist/android/BedrockTokens.kt` | Jetpack Compose                                    | `BedrockPalette`, `BedrockLightColors` / `BedrockDarkColors`, `BedrockSpace`, `BedrockRadius`, `BedrockType`.                                                                                                                                                                                                                         |
| `dist/tokens.dtcg.json`         | Figma Tokens Studio, other tooling                 | Every token in W3C DTCG format with aliases kept; semantic colours split into `color.light.*` and `color.dark.*`.                                                                                                                                                                                                                     |

## Using Bedrock in a project

### Web (Tailwind v4)

```sh
npm i github:xchrisbailey/bedrock
```

```css
@import 'tailwindcss';
@import 'bedrock/design.css';
@import 'bedrock/design.tailwind.css';
```

Pick the font set with `<html data-font="geist">` or `data-font="katagami"`. Dark mode follows `data-color-scheme` on `<html>` (set by ui-sdk's colour-scheme preference; `data-theme` works too) and falls back to the OS setting. Don't use Tailwind's `dark:` for colours: the semantic tokens switch on their own.

Without Tailwind, `design.css` alone gives you the variables plus `.bedrock-hero` … `.bedrock-code` type classes.

### React Native / Expo

```ts
import { themes, space, radius, type, fonts } from 'bedrock/tokens';

const colors = themes[useColorScheme() ?? 'light'];
```

Load the font files with `expo-font` under the names in `fonts.geist.native` or `fonts.katagami.native`.

### SwiftUI

Add the package from `https://github.com/xchrisbailey/bedrock` (Package.swift is at the root), then:

```swift
import Bedrock

ContentView()
    .tint(Colors.primary)
    .bedrockFontSet(.geist) // after registering the font files

Text("Hello")
    .bedrockType(.title2)
    .foregroundStyle(Colors.text)
    .padding(Space.s4)
```

### Rust / Rune

Add the crate from `https://github.com/xchrisbailey/bedrock` in `Cargo.toml`:

```toml
bedrock = { git = "https://github.com/xchrisbailey/bedrock" }
```

```rust
let colors = bedrock::Colors::for_scheme(is_dark);
let bg = colors.bg.as_f32_rgba();
let pad = bedrock::space::S4;
let corner = bedrock::radius::MD;
```

### Android (Compose)

Copy `dist/android/BedrockTokens.kt` into a module (package `design.bedrock`) and pick `BedrockLightColors` or `BedrockDarkColors` with `isSystemInDarkTheme()`. `android/` is a Gradle library module that compiles this file against Compose; CI uses it to check the Kotlin builds.

## Palette

The 10 core ramps come from Volkan's "clean palette" post, sampled from the images (50–900). Six more hues were generated in OKLCH on the same lightness curve and chroma envelope.

| Ramp                                      | Origin   | Role    | Base    |
| ----------------------------------------- | -------- | ------- | ------- |
| paper                                     | source   | canvas  | 50      |
| stone                                     | source   | surface | 200     |
| slate                                     | source   | muted   | 600     |
| graphite                                  | source   | ink     | 900     |
| indigo                                    | source   | primary | 600     |
| sky                                       | source   | info    | 500     |
| coral                                     | source   | accent  | 500     |
| amber                                     | source   | warning | 400     |
| sage                                      | source   | success | 500     |
| crimson                                   | source   | danger  | 600     |
| rose · plum · violet · teal · moss · clay | extended | —       | 500/600 |

App code uses **semantic** tokens (`bg`, `text`, `primary`, `danger-text`…; `scrim` with `on-scrim` for controls over photos). Raw ramps are for charts, tags, avatars and illustration.

Two contrast fixes from the source: `text-muted` is slate-700 in light mode (slate-600 is 4.4:1 on paper), and the `info` fill is sky-600 in light mode (sky-500 is 2.9:1).

### Adding a hue

Edit `EXTENDED` in `design/scripts/palette.py` as `(hue°, peak chroma, base step, note)`, then run `npm run palette && npm run build` (needs Python 3). Open hue gaps: about 160° (green-cyan) and 100° (citron). Never regenerate the 10 source ramps.

## Changing tokens

1. Edit the JSON in `design/tokens` (see [`design/README.md`](design/README.md) for the format).
2. `npm run build` to regenerate every output. It checks the pairs in `design/contrast.json` first and stops if one fails.
3. `npm run check` (lint, format, types, contrast and Tailwind tests).
4. Commit the source and generated files together. CI fails if they're out of sync.

Requires Node 22.18+ (the build runs TypeScript directly). Install with `npm ci`.

## Checks

- `npm run check`: Oxlint (Cloudflare preset), Oxfmt, `tsc`, and the tests in `design/test`.
- `npm run build:check`: rebuilds and fails if the committed outputs changed.
- CI also builds the Swift package for macOS, iOS and watchOS, tests the Rust crate (`cargo test`), and compiles the Compose tokens with Gradle (`android/`).

`design/contrast.json` lists every pair that must pass, with its minimum (4.5:1 for text, 3:1 for fills and control borders, 1.5:1 for the `accent`, `warning` and `reward` fills, which carry `on-*` text rather than standing alone; the translucent `scrim` is composited over both white and black), checked in both schemes by the build and the tests. Its optional `knownGaps` are pairs the rules promise but the tokens don't meet yet; they're printed as warnings and test TODOs. There are none right now. Text on `accent`, `warning` and `reward` fills uses their `on-*` tokens, which stay dark in both schemes.
