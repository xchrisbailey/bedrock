# Design (Bedrock)

## Tokens only

- **Do not write raw colour values** in app code: no hex, `rgb()`, `hsl()`, `oklch()`, system palette literals, or framework default palette classes. Every colour comes from Bedrock's tokens.
- **Use semantic tokens first:** `bg`, `bg-surface`, `bg-subtle`, `bg-muted`, `border`, `border-strong`, `text`, `text-muted`, `text-subtle`, `primary`, `primary-hover`, `on-primary`, `primary-subtle`, `primary-text`, `accent*`, `reward*`, `info*`, `success*`, `warning*`, `on-warning`, `danger*`, `on-danger`, `scrim`, `on-scrim`.
- **Use raw ramps only for** charts, tags, avatars and illustration (`teal-500`, `clay-300`…). Never use a ramp for text, backgrounds or borders of standard UI.
- **Spacing is a 4px grid** (tokens `1`…`16` / `s1`…`s16`, 4px to 64px). No arbitrary spacing values.
- **Radius**: `xs` 4 · `sm` 6 · `md` 10 · `lg` 14 · `xl` 20 · `full`. Buttons and cards use `md`, sheets and floating panels use `lg`, pills and avatars use `full`.
- **Type styles only**: `hero`, `display`, `title1`, `title2`, `title3`, `body`, `callout`, `caption`, `code`. No ad-hoc font sizes or weights. `hero` is for one glanceable number per screen at most.
- **Numbers that must line up** (timers, weights, counts, tables) use the style's mono/numeric variant.
- **Pairings that pass contrast:**
  - Text on a fill: `on-primary` on `primary`, `on-danger` on `danger`, `on-accent` on `accent`, `on-reward` on `reward`, `on-warning` on `warning`, `on-scrim` on `scrim` (only over photos and media). Never put `text` on `accent`, `warning` or `reward`: it turns light in dark mode.
  - Tinted fills: `*-text` on `*-subtle`.
  - `text-subtle` is for placeholders and disabled states only.
- **Missing token?** Don't invent a one-off. Name the role you need in your summary so it can be added to Bedrock (`design/tokens/semantic.json`, then `npm run build`). Never edit Bedrock's generated files inside a project.

## Fonts: chosen per project

Chris picks the font at project creation. It's either **Geist** (https://vercel.com/font) or **Katagami** (https://github.com/Kevin-Liu-01/Katagami).

- **When creating a project,** ask which one, and record the answer in the `## Project` section as `Font: geist` or `Font: katagami`.
- **For an existing project without one,** ask before adding it. Until Chris answers, the system font set is the fallback.
- **Never mix sets or add other font families.** Type styles stay the same whichever set is chosen.
- Both are SIL Open Font License 1.1, so the font files can be bundled.
- Geist's families: Geist, Geist Mono, Geist Serif, Geist Pixel (display only). Katagami's: Katagami Sans, Round, Text, Serif, Mono, plus CJK companions.
- **Geist Pixel** is for display text only: a logo, hero numbers or a splash screen. Never use it for body or UI text.
- **Katagami's extra members:**
  - Text: long reading (articles, books, notes), applied to reading views only.
  - Round: softer interfaces, only if Chris asks for it.
  - CJK: add the companions only when the app shows Chinese, Japanese or Korean text.

## Look and feel

- The canvas is `bg` (warm paper), and cards sit on `bg-surface` with a `border` hairline. Use no pure white backgrounds.
- **Borders over shadows.** Shadows belong only on floating layers: menus, popovers, dialogs, toasts.
- **One primary action per view**, in `primary`. Secondary actions are neutral: `bg-subtle` fill or `border-strong` outline, with `text`.
- Signal colours (`danger`, `warning`, `success`, `info`) mean state. Don't use them as decoration. `accent` (coral) is for highlights and empty states, never body text. `reward` (gold) is for achievements only, such as a personal record or a milestone; its text uses `reward-text`.
- No gradients, no emoji as icons, no coloured left-border cards, no blue-to-purple "AI" styling.
- Default icon colour is `text-muted`; use the signal token when an icon shows state.
- Motion: default to 150–200ms ease-out for enter and exit (platform motion skills override the details where used). Always honour the platform's reduced-motion setting.

## Never (design)

- Never hard-code a font family or add a font outside the project's chosen set.
- Never use raw colour values in app code.
- Never edit Bedrock's generated token files inside a project.
- Never use `warning` (amber), `accent` (coral) or `reward` (gold) as text colours; use their `*-text` tokens.
