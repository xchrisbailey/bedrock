# Stack: Expo and React Native

## Fonts in Expo

- Load the chosen set's files with `expo-font` under the names in `fonts.geist.native` or `fonts.katagami.native` from `bedrock/tokens`.

## Expo / React Native UI

- Install Bedrock (`npm i github:xchrisbailey/bedrock`) and use resolved colours from `bedrock/tokens`: `themes[colorScheme]` with `useColorScheme()`. Spacing comes from `space`, radius from `radius`, and type styles from `type`. Don't write raw values.

## Motion and interaction: Emil Kowalski's skills

- Use Emil Kowalski's skills (https://github.com/emilkowalski/skills). If they aren't installed, install the whole set at **project scope** so they're committed with the repo: `npx skills@latest add emilkowalski/skills`. If `npx` is missing, stop and ask.
- Use them for motion and interaction craft:
  - `emil-design-eng` is the base skill.
  - `animate-expo` for React Native and Expo motion.
  - `gestures` for drag, swipe and sheets, and `choreograph` for multi-element motion.
  - `ask-emil` when unsure which skill fits.
- **Before finishing UI work:**
  - Run `review-animations` on any motion you added or changed.
  - Run `break-ui` on new screens: long text, empty lists, huge counts.
- **At the end of a session with design corrections,** run `learn-taste`. It writes the project's `DESIGN.md`. If a correction should apply to every project, such as a token, colour or type change, say so in your summary so it can go into Bedrock.
- **Precedence:**
  - Emil's skills decide motion: easing, duration, choreography, gestures, performance. They override Bedrock's default timings.
  - Bedrock's design tokens decide colours, type, spacing and radius.
  - Ask Chris before adding any UI library recommended by `pick-ui-library`.
  - When Emil's skills and Bedrock's design rules conflict, mention it in your summary.

## Before you finish (Expo)

- UI changes: `review-animations` and `break-ui` are done.

## Never (Expo)

- Never add a UI library suggested by `pick-ui-library` without asking Chris.
