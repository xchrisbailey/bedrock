# Bedrock

Chris's design system and project rules for SwiftUI, web and Expo projects: quiet paper neutrals, one confident indigo, and a few warm signals.

The tokens in [`design/tokens`](design/tokens) are the source of truth. `npm run build` turns them into CSS, a Tailwind v4 theme, typed JS for React and React Native, a Swift package, Jetpack Compose tokens and a W3C DTCG export. The generated files are committed, so projects consume Bedrock straight from git with no build step.

The design itself (principles, palette, type, components) is documented in the **Bedrock Design** design-system artifact. [`rules/AGENTS.md`](rules/AGENTS.md) is the rulebook for coding agents working in Bedrock-based projects.

## Repo layout

```
design/
  tokens/          Source of truth (W3C DTCG JSON). Edit these.
  build/           Style Dictionary build: model.ts + one format per output
  test/            Contrast and Tailwind checks
dist/              Generated: web, Android and DTCG outputs
swift/Sources/Bedrock/
  Generated/       Generated: Palette, Colors, Space, Radius, type styles
  *.swift          Hand-written SwiftUI helpers (.bedrockType, .bedrockFontSet)
Package.swift      Swift package "Bedrock"
rules/AGENTS.md    Agent rules for every project
templates/         Lint and format config to copy into projects
```

## Outputs

| File                            | For                                | What it is                                                                                                                                   |
| ------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `dist/web/design.css`           | Any web project                    | Every token as a `--bedrock-*` variable. Light by default, dark via `data-color-scheme="dark"` or the OS setting. Font sets via `data-font`. |
| `dist/web/design.tailwind.css`  | Tailwind v4                        | `@theme` mapping utilities to the variables: `bg-bg`, `text-text-muted`, `rounded-md`, `text-body`. Tailwind's default palette is removed.   |
| `dist/web/tokens.js` + `.d.ts`  | React, React Native, Expo          | `palette`, `themes.light/dark`, `cssVars`, `space`, `radius`, `type`, `fonts`, all with literal types.                                       |
| `swift/Sources/Bedrock/`        | SwiftUI (iOS 17+, macOS 14+)       | `Palette`, `Colors` (dynamic light/dark), `Space`, `Radius`, `TypeStyle`, `FontSet`, `.bedrockType(_:)`, `.bedrockFontSet(_:)`.              |
| `dist/android/BedrockTokens.kt` | Jetpack Compose                    | `BedrockPalette`, `BedrockLightColors` / `BedrockDarkColors`, `BedrockSpace`, `BedrockRadius`, `BedrockType`.                                |
| `dist/tokens.dtcg.json`         | Figma Tokens Studio, other tooling | Every token in W3C DTCG format with aliases kept; semantic colours split into `color.light.*` and `color.dark.*`.                            |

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

Pick the font set with `<html data-font="geist">` or `data-font="katagami"`. Dark mode follows `data-color-scheme` on `<html>` (set by ui-sdk's colour-scheme preference) and falls back to the OS setting. Don't use Tailwind's `dark:` for colours: the semantic tokens switch on their own.

Without Tailwind, `design.css` alone gives you the variables plus `.bedrock-display` … `.bedrock-code` type classes.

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

### Android (Compose)

Copy `dist/android/BedrockTokens.kt` into a module (package `design.bedrock`) and pick `BedrockLightColors` or `BedrockDarkColors` with `isSystemInDarkTheme()`. There's no Gradle module yet; add one if an Android project needs it.

## Changing tokens

1. Edit the JSON in `design/tokens` (see [`design/README.md`](design/README.md) for the format).
2. `npm run build` to regenerate every output.
3. `npm run check` (lint, format, types, contrast and Tailwind tests).
4. Commit the source and generated files together. CI fails if they're out of sync.

Requires Node 22.18+ (the build runs TypeScript directly). Install with `npm ci`.

## Checks

- `npm run check`: Oxlint (Cloudflare preset), Oxfmt, `tsc`, and the tests in `design/test`.
- `npm run build:check`: rebuilds and fails if the committed outputs changed.
- CI also builds the Swift package for macOS and iOS.

The contrast test checks the README's promises: every semantic text pair passes WCAG AA (4.5:1) in both schemes, and fills and control borders reach 3:1 against `bg`. Known gaps are reported as TODOs rather than failures:

- In dark mode, `text` on `warning` (2.1:1) and `text` on `accent` (2.5:1) fail, because `text` turns light. Use `on-accent` on accent; warning needs an `on-warning` token.
- In light mode, `accent` (coral-500) is 2.98:1 on `bg`, just under 3:1.
