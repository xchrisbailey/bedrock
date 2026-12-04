# Project rules (Bedrock)

Chris's rules for coding agents (Claude Code, Codex, OpenCode) on every project. This file is the core: Part A applies to all projects, and Part B is Bedrock's design system for anything with a UI. Platform rules live beside it and are added only where they apply.

| Platform file | For                                                              |
| ------------- | ---------------------------------------------------------------- |
| `swift.md`    | Swift and SwiftUI apps (iOS, iPadOS, macOS, watchOS, visionOS)   |
| `web.md`      | Web apps and sites (Rat Stack, Vite+, Electron). Add `js.md` too |
| `expo.md`     | Expo and React Native apps. Add `js.md` too                      |
| `js.md`       | Any JavaScript or TypeScript: tooling and, for UI, motion skills |

**Setup:** a project's `AGENTS.md` is this file up to `## Project`, then each platform file that applies, in the table's order, then the project's own `## Project` section. In `CLAUDE.md`, add the line `@AGENTS.md`. Where the project section conflicts with these rules, the project section wins.

These rules override defaults or habits you bring. If a rule blocks the task, stop and ask; don't work around it.

# Part A: General

## A1. Dependencies

- Install with the project's package manager (look at the lockfile). Don't switch package managers.
- If a release-age, security or other install policy blocks a package, stop and ask. Don't change the policy.
- Use the docs that ship with the installed version (`node_modules/<pkg>/docs`, skills, `llms.txt`) over memory.

## A2. Workflow: Matt Pocock's skills

Matt Pocock's skills (https://github.com/mattpocock/skills) are the default way work moves from idea to shipped code.

**Install** (once per agent, one method each; installing twice duplicates every skill):

- Claude Code: `claude plugin install mattpocock-skills@claude-plugins-official`
- Codex: `codex plugin marketplace add mattpocock/skills`, then `codex plugin add mattpocock-skills@mattpocock`
- OpenCode and others: `npx skills@latest add mattpocock/skills -a opencode`, including `setup-matt-pocock-skills`

**Per repo, once:** run `/setup-matt-pocock-skills` before the other skills. It asks which issue tracker to use, the triage labels, and where docs go. Ask Chris; don't choose for him.

**The flow** for any feature or non-trivial change:

1. `grill-with-docs`: stress-test the idea and update the domain docs (glossary, ADRs).
2. `to-spec`: turn the conversation into a spec on the tracker.
3. `to-tickets`: break the spec into tracer-bullet tickets with blocking edges.
4. `implement-spec`: build the spec ticket by ticket, ending with its code review.
5. `retro`: suggest improvements to the environment after the session.

- Don't skip ahead. Without a spec and tickets from this flow, don't start implementing a feature. Small, self-contained fixes such as a typo or a one-file bug can go straight to code; say that you did.
- Move to the next step only when Chris says to, unless he asked for the whole flow end to end.
- Read the glossary and ADRs that `grill-with-docs` maintains before planning, and use their terms in code, specs and tickets.
- `implement-spec`'s review doesn't replace the gate: A9 still applies before you report done.
- If `retro` suggests something that would help every project, such as a new rule or check, say so, so it can go into Bedrock.
- Other skills in the set, such as `diagnosing-bugs` and `tdd`, are fine where they fit. The five-step flow stays the default.

## A9. Before you finish

- The gate in each platform file that applies passes.
- Report what you ran, what passed, and anything you couldn't check. Don't claim something works if you didn't run it.

# Part B: Design

## B1. Tokens only

- **Do not write raw colour values** in app code: no hex, `rgb()`, `hsl()`, `oklch()`, SwiftUI `Color.blue` or `Color(red:…)`, and no Tailwind default palette classes (`bg-gray-100`, `text-blue-600`). Every colour comes from Bedrock's tokens.
- **Use semantic tokens first:** `bg`, `bg-surface`, `bg-subtle`, `bg-muted`, `border`, `border-strong`, `text`, `text-muted`, `text-subtle`, `primary`, `primary-hover`, `on-primary`, `primary-subtle`, `primary-text`, `accent*`, `reward*`, `info*`, `success*`, `warning*`, `on-warning`, `danger*`, `on-danger`, `scrim`, `on-scrim`.
- **Use raw ramps only for** charts, tags, avatars and illustration (`teal-500`, `clay-300`…). Never use a ramp for text, backgrounds or borders of standard UI.
- **Spacing is a 4px grid**: Tailwind `p-1`…`p-16`, Swift `Space.s1`…`Space.s16`. No arbitrary values (`p-[13px]`, `mt-[7px]`).
- **Radius**: `xs` 4 · `sm` 6 · `md` 10 · `lg` 14 · `xl` 20 · `full`. Buttons and cards use `md`, sheets and floating panels use `lg`, pills and avatars use `full`.
- **Type styles only**: `hero`, `display`, `title1`, `title2`, `title3`, `body`, `callout`, `caption`, `code`. No ad-hoc font sizes or weights. `hero` is for one glanceable number per screen at most.
- **Numbers that must line up** (timers, weights, counts, tables) use the style's mono variant: Swift `.bedrockType(.title2.numeric)`, web `font-mono` with the type class.
- **Pairings that pass contrast:**
  - Text on a fill: `on-primary` on `primary`, `on-danger` on `danger`, `on-accent` on `accent`, `on-reward` on `reward`, `on-warning` on `warning`, `on-scrim` on `scrim` (only over photos and media). Never put `text` on `accent`, `warning` or `reward`: it turns light in dark mode.
  - Tinted fills: `*-text` on `*-subtle`.
  - `text-subtle` is for placeholders and disabled states only.
- **Missing token?** Don't invent a one-off. Name the role you need in your summary so it can be added to Bedrock (`design/tokens/semantic.json`, then `npm run build`). Never edit Bedrock's generated files inside a project.

## B2. Fonts: chosen per project

Chris picks the font at project creation. It's either **Geist** (https://vercel.com/font) or **Katagami** (https://github.com/Kevin-Liu-01/Katagami).

- **When creating a project,** ask which one, and record the answer in the `## Project` section as `Font: geist` or `Font: katagami`.
- **For an existing project without one,** ask before adding it. Until Chris answers, the system font set is the fallback.
- **Never mix sets or add other font families.** Type styles (B1) stay the same whichever set is chosen.
- Both are SIL Open Font License 1.1, so the font files can be bundled. Each platform file says how to install and activate them.
- Geist's families: Geist, Geist Mono, Geist Serif, Geist Pixel (display only). Katagami's: Katagami Sans, Round, Text, Serif, Mono, plus CJK companions.
- **Geist Pixel** is for display text only: a logo, hero numbers or a splash screen. Never use it for body or UI text.
- **Katagami's extra members:**
  - Text: long reading (articles, books, notes), applied to reading views only.
  - Round: softer interfaces, only if Chris asks for it.
  - CJK: add the companions only when the app shows Chinese, Japanese or Korean text.

## B3. Look and feel

- The canvas is `bg` (warm paper), and cards sit on `bg-surface` with a `border` hairline. Use no pure white backgrounds.
- **Borders over shadows.** Shadows belong only on floating layers: menus, popovers, dialogs, toasts.
- **One primary action per view**, in `primary`. Secondary actions are neutral: `bg-subtle` fill or `border-strong` outline, with `text`.
- Signal colours (`danger`, `warning`, `success`, `info`) mean state. Don't use them as decoration. `accent` (coral) is for highlights and empty states, never body text. `reward` (gold) is for achievements only, such as a personal record or a milestone; its text uses `reward-text`.
- No gradients, no emoji as icons, no coloured left-border cards, no blue-to-purple "AI" styling.
- Icons: SF Symbols on Apple, `lucide-react` on the web. Default colour is `text-muted`; use the signal token when an icon shows state.
- Motion: default to 150–200ms ease-out for enter and exit. On web and Expo, Emil's skills (A7) decide the details. Always honour `prefers-reduced-motion` / `accessibilityReduceMotion`.

# Never

- Never start implementing a feature without going through the A2 flow, unless it's a small, self-contained fix.
- Never change an install policy or package manager to get a dependency in.
- Never report a check as passing without running it.
- Never hard-code a font family or add a font outside the project's chosen set (B2).
- Never use raw colour values in app code (B1).
- Never edit Bedrock's generated files (`design.css`, `tokens.js`, `Palette.swift`…) inside a project.
- Never use `warning` (amber), `accent` (coral) or `reward` (gold) as text colours; use their `*-text` tokens.

## Project

<!-- Project-specific rules: stack, commands, folders, decisions. -->
