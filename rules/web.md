# Platform: Web

## A3. Web projects: choose the stack

Every new web project starts from **Rat Stack** (https://ratstack.sh) or **Vite+** (https://viteplus.dev). Pick the one that fits, say which and why in one or two sentences, and ask Chris before scaffolding if it isn't clear. An existing project keeps its stack; don't migrate it unasked.

| Choose **Rat Stack** when…                                                | Choose **Vite+** when…                                                                                                                                  |
| ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| It's a full-stack product: backend logic, a database, auth, durable state | It's frontend-heavy, with light server needs at most (SSR, server functions, an API proxy via TanStack Start): SPA, dashboard, static or marketing site |
| It's hosted on Cloudflare (Workers, Durable Objects, D1/Hyperdrive)       | It's an Electron renderer, browser extension or embedded web UI                                                                                         |
| It needs the same capability exposed as HTTP, CLI, MCP and RPC            | It's a library or package (`vp pack`)                                                                                                                   |
| Infrastructure should be code alongside the app (Alchemy)                 | The backend lives elsewhere: an existing API, a third-party service, or none                                                                            |
| Effect, XState and a monorepo are acceptable overhead                     | It should be React + TanStack + ui-sdk + Bedrock design with minimal moving parts                                                                       |

If both fit, prefer **Vite+**: it's smaller, and you can move to Rat Stack later when a real backend appears.

**Rat Stack setup**

- Start from the template and follow its `AGENTS.md`. It's the repo law for architecture, commands and the check gate.
- Run its keep-or-cut step to remove pieces the project doesn't need.
- Replace its Project law and Architecture sections with this project's rules, and keep this file's Part A and Part B alongside them.
- Rat Stack's toolchain wins inside a Rat Stack repo: pnpm, Turborepo, Oxlint with Ultracite and its anti-slop rules, Oxfmt, and effect-tsrs. Don't swap in the Cloudflare Oxlint preset or loosen its fence.
- Its gate before claiming a change is ready: `pnpm turbo run check test build --summarize`.

**Vite+ setup**

- Scaffold with `vp create`, or `npm create vite-plus@latest` (or the pnpm/bun/yarn equivalent) when the global `vp` isn't installed. Use `vp migrate` to convert an existing Vite project.
- Use `vp` for the lifecycle: `vp install`, `vp dev`, `vp check` (format, lint, type checks), `vp test` (Vitest) and `vp build`.
- Lint and format config go in `vite.config.ts`, not separate files: copy `templates/vite-plus/vite.config.ts` (Cloudflare preset in `lint`, `fmt: {}`). Per-path rules use `lint.overrides`; nested lint configs are ignored.

## A4. Web libraries: TanStack first

In web work, a TanStack library is the default whenever one covers the need. Check https://tanstack.com/libraries before reaching for anything else, and use the React adapters.

| Need                                                | Use                                      | Instead of                                  |
| --------------------------------------------------- | ---------------------------------------- | ------------------------------------------- |
| App framework, SSR, server functions                | **Start** (on Vite+)                     | Next.js, Remix, React Router framework mode |
| Routing, search params, loaders                     | **Router**                               | React Router, wouter                        |
| Server state, fetching, caching, mutations          | **Query**                                | SWR, RTK Query, fetch in effects            |
| Client-first reactive data synced with an API       | **DB**                                   | ad-hoc stores                               |
| Shared client state                                 | **Store**                                | Zustand, Redux, Jotai                       |
| AI features: chat, streaming, tools                 | **AI**                                   | Vercel AI SDK, LangChain.js                 |
| Forms and validation                                | **Form**                                 | React Hook Form, Formik                     |
| Tables and data grids                               | **Table**                                | AG Grid, MUI DataGrid                       |
| Long lists                                          | **Virtual**                              | react-window, react-virtuoso                |
| App-level keyboard shortcuts                        | **Hotkeys**                              | mousetrap, react-hotkeys-hook               |
| Debounce, throttle, rate limiting, queues           | **Pacer**                                | lodash debounce, p-queue                    |
| Charts                                              | **Charts**                               | Recharts, Chart.js                          |
| Markdown / AI-stream documents, syntax highlighting | **Markdown**, **Highlight**              | remark/react-markdown, Shiki, Prism         |
| Devtools                                            | **Devtools** (with each library's panel) | —                                           |

- Follow the docs and agent skills that ship with the installed packages over memory, as in A1. Pin exact versions of libraries marked alpha or beta (Store, Pacer, Hotkeys, Devtools), and mention when you add one.
- **Division of labour with ui-sdk:** ui-sdk owns component behaviour (focus, keyboard navigation inside a control, popups, selection). TanStack owns data, routing and app state. Hotkeys is for app-wide shortcuts, not keyboard handling inside a control. Use Virtual for virtualization unless a ui-sdk component needs it tied into its own focus and selection; in that case use ui-sdk's virtualizer and say why.
- Never swap React for **Redact**, or adopt another alternative runtime, unasked.
- **Rat Stack exception:** Foldkit, Effect and Rat Stack's contracts own routing, data and state. Use TanStack only for gaps its stack doesn't cover, such as Table, Virtual, Pacer or Charts, and never in a way that bypasses a contract.
- Not covered by TanStack? Pick a small, well-maintained library, and ask Chris before adding anything sizeable.

## A8. Designing sites: Hallmark

- Design websites and web pages with Hallmark (https://www.usehallmark.com/), an open-source design skill for coding agents. That covers new sites, landing and marketing pages, and redesigns of existing pages.
- If it isn't installed, install it: `npx skills add nutlope/hallmark -g`. If `npx` is missing, stop and ask.
- Build with `/hallmark <prompt>`; redesign with `/hallmark redesign <path>`. Give it real material (copy, numbers, screenshots, photos) rather than letting it invent placeholders.
- **Precedence:**
  - Hallmark decides page design: layout, composition, hierarchy, imagery and copy structure.
  - Bedrock's design tokens and Part B still decide colours, type, spacing and radius. Don't use Hallmark's themes; apply Bedrock's tokens to its layouts.
  - When Hallmark and Bedrock's design rules conflict, mention it in your summary.

## Fonts on the web

|                           | Geist                                                                                            | Katagami                                                                                                                                                                                    |
| ------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Install (Vite+, Electron) | `npm i @fontsource-variable/geist @fontsource-variable/geist-mono`, import both in the app entry | No npm package. Self-host the release's font files with `@font-face` (always for Electron and offline apps), or link `https://katagami.kevinliu.studio/fonts/katagami.css` for online sites |
| Activate                  | `<html data-font="geist">`                                                                       | `<html data-font="katagami">`                                                                                                                                                               |

- `design.css` swaps `--bedrock-font-sans`, `-mono` and `-serif` on `data-font`. Tailwind's `font-sans`, `font-mono` and `font-serif` follow. Never hard-code a `font-family`.

## B4. Web UI (React, Electron)

**Rat Stack exception:** Rat Stack's web app is Foldkit with Effect UI headless primitives, not React. There, use Effect UI instead of ui-sdk and skip the React wrapper rules below. Keep Bedrock's look: set Rat Stack's existing CSS tokens to Bedrock's design values rather than adding a second token layer. All of B1, B2, B3 and the dark-mode rule still apply.

### Stack

- React 19+, TanStack (A4), Tailwind v4, Bedrock's `design.css` + `design.tailwind.css` (`npm i github:<owner>/bedrock`, then `@import "bedrock/design.css"`), and **ui-sdk** (`@ui-sdk/react`, `@ui-sdk/core`) for every interactive control.
- Do not add other component or behaviour libraries: no Radix, shadcn/ui, Headless UI, React Aria, Base UI, MUI, Chakra, Mantine, Ark, or Floating UI.
- Do not hand-roll keyboard navigation, focus management, typeahead, popups, drag and drop or virtualization. ui-sdk has behaviours for these (`createRovingFocus`, `createTypeahead`, `createPopup`, `createSelection`, `createReorder`, `createVirtualizer`…).

### Before building anything interactive

1. Follow the `ui-sdk` skill if it's installed (`npx skills@latest add vercel-labs/ui --skill ui-sdk`). Otherwise read `node_modules/@ui-sdk/core/skills/`.
2. Read `node_modules/@ui-sdk/react/docs/llms.txt`. Use the docs for the installed version, not memory.
3. Choose, in this order:
   - (a) an existing ui-sdk component,
   - (b) existing behaviours composed together,
   - (c) a new primitive with `definePrimitive`. Before writing one, search `docs/core.md` by heading and read `docs/rendering.md`.
4. Start with one working example with fixed data, then add edge cases: empty, loading, error, disabled, long text.

### Styled wrappers

- Style each ui-sdk component **once**, in `src/components/ui/<name>.tsx`. App code imports the wrapper, never `@ui-sdk/react/*` directly. Reuse an existing wrapper before creating one.
- Style through **`data-slot` and state attributes**, never generated ids or DOM position. Tailwind v4 data variants work directly: `data-open:`, `data-highlighted:`, `data-selected:`, `data-disabled:`, `data-placeholder:`.
- Popups use `bg-bg-surface border border-border rounded-md shadow-lg`, sized with the anchor variables: `w-(--anchor-width) max-h-(--available-height)`.
- Enter and exit animations use `data-starting-style` and `data-ending-style`, which keep the part mounted until the transition ends.
- Focus ring on every focusable part: `outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary`.

| State            | Classes                                                                             |
| ---------------- | ----------------------------------------------------------------------------------- |
| Control at rest  | `bg-bg-surface border border-border-strong text-text rounded-md px-3 h-9 text-body` |
| Open / active    | `data-open:border-primary`                                                          |
| Highlighted item | `data-highlighted:bg-bg-subtle`                                                     |
| Selected item    | `data-selected:text-primary-text data-selected:font-medium`                         |
| Placeholder      | `data-placeholder:text-text-subtle`                                                 |
| Disabled         | `data-disabled:opacity-50 data-disabled:pointer-events-none`                        |
| Invalid          | `aria-invalid:border-danger` and the message in `text-danger-text text-caption`     |

```tsx
// src/components/ui/select.tsx: reference wrapper
import * as S from '@ui-sdk/react/select';

export function Select({
  label,
  placeholder,
  items,
  ...props
}: {
  label: string;
  placeholder?: string;
  items: { value: string; label: string }[];
} & Omit<React.ComponentProps<typeof S.Select>, 'children'>) {
  return (
    <S.Select placeholder={placeholder} {...props}>
      <S.SelectLabel className="text-caption text-text-muted mb-1 block">{label}</S.SelectLabel>
      <S.SelectTrigger className="flex h-9 w-full items-center justify-between gap-2 rounded-md border border-border-strong bg-bg-surface px-3 text-body text-text outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary data-open:border-primary data-disabled:opacity-50">
        <S.SelectValue className="truncate data-placeholder:text-text-subtle" />
      </S.SelectTrigger>
      <S.SelectContent className="w-(--anchor-width) max-h-(--available-height) overflow-auto rounded-md border border-border bg-bg-surface p-1 shadow-lg transition-opacity duration-150 data-starting-style:opacity-0 data-ending-style:opacity-0">
        {items.map((i) => (
          <S.SelectItem
            key={i.value}
            value={i.value}
            className="rounded-sm px-2 py-1.5 text-body text-text data-highlighted:bg-bg-subtle data-selected:text-primary-text data-selected:font-medium data-disabled:opacity-50"
          >
            {i.label}
          </S.SelectItem>
        ))}
      </S.SelectContent>
    </S.Select>
  );
}
```

### Dark mode

- Use ui-sdk's colour-scheme preference: `createColorScheme({ storage: createLocalStorage("color-scheme"), global: true })` with `<Preferences>` from `@ui-sdk/react/preferences`. Put `preferencesScript([colorScheme])` at the top of `<head>` so there is no flash before first paint. Server-rendered apps use the `"color-scheme"` cookie via `createCookieStorage` / `readColorScheme`.
- `design.css` already responds to `data-color-scheme` on `<html>`. Semantic tokens swap on their own, so **don't use Tailwind `dark:` to change colours.** Use `dark:` only for genuinely different content, such as a different illustration.

### Check by hand

- Check by hand: Tab in, use the arrow keys, select with Enter, close with Escape. Try the empty state and both colour schemes.
- Write tests for the interactions you built with `@ui-sdk/core/testing` (keyboard, focus, ARIA).

## Before you finish (web)

- Sites designed with Hallmark (A8): it has linted and reviewed the page.

## Never (web)

- Never use a non-TanStack library where a TanStack one covers the need (A4), unless Chris says so.
- Never start a web project without choosing Rat Stack or Vite+ (A3), or migrate an existing project between them unasked.
- Never use Tailwind default palette classes, arbitrary values, or `style={{ color: "#…" }}`.
- Never add another UI library or copy in shadcn or Radix components.
- Never import `@ui-sdk/react/*` in app code; always go through `components/ui/` wrappers.
- Never use Tailwind `dark:` for colours.
- Never reimplement focus, keyboard or popup behaviour by hand.
