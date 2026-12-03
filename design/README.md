# Tokens and build

## Source format

The files in `tokens/` use the [W3C Design Tokens (DTCG)](https://www.designtokens.org/) format: each token has a `$value`, and optionally `$type`, `$description` and `$extensions`. References use `{group.token}`.

| File              | Group     | Notes                                                                                                                                        |
| ----------------- | --------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `palette.json`    | `palette` | Raw ramps, `palette.<ramp>.<step>` with hex values. 17 ramps × 50–900.                                                                       |
| `semantic.json`   | `color`   | Semantic colours. `$value` holds both schemes: `{ "light": "{palette.indigo.600}", "dark": "{palette.indigo.400}" }`.                        |
| `space.json`      | `space`   | 4px grid, `space.0` … `space.16`, in px.                                                                                                     |
| `radius.json`     | `radius`  | `radius.xs` … `radius.full`, in px.                                                                                                          |
| `font.json`       | `font`    | Font roles (`sans`, `mono`, `serif`) with the system stack as the default.                                                                   |
|                   | `fontSet` | Geist and Katagami. Each role overrides `font.<role>`; `$extensions.bedrock.native` is the family name for apps.                             |
| `typography.json` | `type`    | Type styles. `fontFamily` must reference a role (`{font.sans}`); `$extensions.bedrock.dynamicType` is the SwiftUI text style it scales with. |

`semantic.json` tokens may set `$extensions.bedrock.watchOS` to a hex value for Apple Watch, which is always dark (`bg` is `#000000` there). Without one, the watch uses the `dark` value. Only the Swift output reads it.

Two things go beyond plain DTCG, on purpose:

- **Light and dark in one token.** Keeping both values side by side makes it hard to forget one. The DTCG export (`dist/tokens.dtcg.json`) splits them into `color.light.*` and `color.dark.*` for tools that expect plain DTCG.
- **`$extensions.bedrock`** carries opacity (`alpha`) and platform hints (`native`, `dynamicType`, `watchOS`).

A translucent semantic colour (`scrim`) keeps its alias in `$value` and sets `$extensions.bedrock.alpha`, between 0 and 1, which applies to every scheme and to `watchOS`. Each output bakes it in: CSS `color-mix`, SwiftUI `.opacity`, Compose `copy(alpha = …)`, and `#rrggbbaa` in JS and the DTCG export, which keeps the alias in `$extensions.bedrock.alias`.

Semantic colours should point at palette swatches. A literal hex (like `on-primary`'s `#ffffff`) works but stays a literal on every platform.

## Adding a token

- **Semantic colour:** add it to `semantic.json` with both schemes and a `$description` saying where it's used. It appears as `--bedrock-<name>`, `bg-<name>`/`text-<name>`, `themes.*.<camelName>`, `Colors.<camelName>` and `BedrockColors.<camelName>`. If it's a text or fill colour, add its pairs to `contrast.json`.
- **Ramp:** add `palette.<name>` with steps 50–900.
- **Type style:** add it to `typography.json` with a `dynamicType`.
- **Font set:** add `fontSet.<id>` with at least `sans`, `mono` and `serif`, each with a `native` name.

Then run `npm run build` and `npm run check`.

## Contrast

`contrast.json` lists `[foreground, background, minimum]` pairs. The build checks each in light and dark and stops if one fails; `test/contrast.test.ts` checks the built themes the same way. A translucent background takes a fourth value, the opaque `#rrggbb` backdrop it is composited over, and fails without one. `on-scrim` is checked over both white and black, the extremes of a photo. `knownGaps` are pairs the rules promise but the tokens don't meet yet: they're reported, not enforced. When a gap is fixed, move it into `pairs`.

## Palette generator

`scripts/palette.py` (Python 3, no dependencies) regenerates the extended hues in `tokens/palette.json` from `(hue, peak chroma, base step, note)` on the source ramps' lightness curve. It leaves the 10 source ramps untouched. Run it with `npm run palette`.

## How the build works

`build/build.ts` runs [Style Dictionary](https://styledictionary.com) 5, which reads the source and resolves references. `build/model.ts` turns the resolved tokens into a small typed model (palette, colours, space, radius, fonts, font sets, type) and validates it, so a malformed token fails the build with its path.

Each file in `build/formats/` is a plain function from that model to one output file. To add a platform, write a format and add a line to `outputs` in `build.ts`.

| Format                | Output                                       |
| --------------------- | -------------------------------------------- |
| `formats/css.ts`      | `dist/web/design.css`                        |
| `formats/tailwind.ts` | `dist/web/design.tailwind.css`               |
| `formats/js.ts`       | `dist/web/tokens.js`, `dist/web/tokens.d.ts` |
| `formats/swift.ts`    | `swift/Sources/Bedrock/Generated/*.swift`    |
| `formats/compose.ts`  | `dist/android/BedrockTokens.kt`              |
| `formats/dtcg.ts`     | `dist/tokens.dtcg.json`                      |

## Unit choices

- CSS sizes for spacing and type are in `rem` (16px root), so they follow the browser's text size. Radii and letter-spacing stay in `px`.
- JS, Swift and Compose use unitless numbers (points / dp / sp).
- Swift type styles scale with Dynamic Type through `@ScaledMetric`, relative to each style's `dynamicType`.
