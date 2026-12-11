# Stack: Swift and SwiftUI

## SwiftUI Pro skill

- Every SwiftUI project uses Paul Hudson's **SwiftUI Pro** skill (`swiftui-pro`, https://github.com/twostraws/SwiftUI-Agent-Skill).
- If it isn't installed, install it at **project scope** so it's committed with the repo, then select Claude Code, Codex and any other agents in use:
  `npx skills add https://github.com/twostraws/swiftui-agent-skill --skill swiftui-pro`
  (Claude Code plugin alternative: `/plugin marketplace add twostraws/SwiftUI-Agent-Skill`, then `/plugin install swiftui-pro@swiftui-agent-skill`.)
- If `npx` is missing, stop and ask. Don't install Node or Homebrew yourself.
- Load and follow the skill for any SwiftUI work: views, navigation, state, layout, animation, accessibility.
- Before finishing a SwiftUI change, run a SwiftUI Pro review of the files you touched (`/swiftui-pro` in Claude Code, `$swiftui-pro` in Codex) and fix what it finds.
- **Precedence:** SwiftUI Pro decides _how_ to write SwiftUI (modern APIs, state, navigation, performance, deprecated API). Bedrock's design rules decide _what it looks like_ (colours, type, spacing, radius, component choices). If the two conflict, the design rules win on appearance and SwiftUI Pro wins on API usage. Mention any conflict in your summary.

## Fonts in SwiftUI

- Bundle the chosen set's release files (Geist's GitHub release, or Katagami's), register them, then call `.bedrockFontSet(.geist)` or `.bedrockFontSet(.katagami)` once at the app root.
- On iOS, list the files under `UIAppFonts` in Info.plist; on macOS, set `ATSApplicationFontsPath`. `.bedrockType(_:)` then uses the chosen family and still scales with Dynamic Type.

## SwiftUI UI

- Add the `Bedrock` Swift package from `https://github.com/xchrisbailey/bedrock` (`Package.swift` is at its root) and `import Bedrock`. Use `Colors.*`, `Palette.*` (ramps only, per Design rules; pair light/dark swatches with `Color.bedrockAdaptive(light:dark:)`), `Space.*` (`Space.s1`…`Space.s16`), `Radius.*` and `.bedrockType(_:)` (with `.numeric`, e.g. `.bedrockType(.title2.numeric)`, for numbers that must line up).
- **Icons and motion:** use SF Symbols (`Colors.textMuted` by default; signal token for state). Always honour `accessibilityReduceMotion`.
- **Native controls first**: `Button`, `Toggle`, `Picker`, `Menu`, `List`, `Form`, `NavigationStack` / `NavigationSplitView`, `.sheet`, `.inspector`, `.searchable`, `.toolbar`, `.contextMenu`. Theme them with Bedrock's tokens rather than rebuilding them.
- **Adaptive tabs (iOS 27+):** to turn a `TabView` into a sidebar on wide iPhone layouts (including iPhone Duo's inner display), combine `.tabViewStyle(.sidebarAdaptable)` with `.defaultTabBarPlacement(.sidebar)`; `.sidebarAdaptable` alone does not convert tabs on iPhone. Gate with `if #available(iOS 27, *)` when targeting older OSes.
- Set `.tint(Colors.primary)` once at the app root. Backgrounds use `Colors.bg`, and grouped content uses `Colors.bgSurface` with `.scrollContentBackground(.hidden)` where needed.
- **Button emphasis in content:** use `.bordered` or `.plain` for secondary actions, and `role: .destructive` for destructive actions. For the one primary action — especially inside `Form` or `List`, where `.borderedProminent` renders white text over `.tint(Colors.primary)` (failing contrast in dark mode against `indigo400`) and adopts system row geometry — use a custom `ButtonStyle` in `DesignSystem/` that pairs `Colors.onPrimary` on `Colors.primary` (with `Colors.primaryHover` pressed) and `Radius.md`. Floating buttons follow Liquid Glass below.
- **Typography & Bold Text:** text uses `.bedrockType(...)` plus `Colors.text` / `Colors.textMuted`. Never write `.font(.system(size:))` with a literal size or scatter ad-hoc `.fontWeight(.semibold)` / `.fontWeight(...)` modifiers: `.bedrockType(...)` owns each style's weight and automatically steps it up for Bold Text (`legibilityWeight == .bold`), whereas ad-hoc weights bypass `TypeStyle` and accessibility scaling. Where a view modifier cannot reach (such as `AttributedString` or chart labels), use `Font.bedrock(_:fontSet:bold:)` passing `legibilityWeight == .bold`.
- **Empty states:** use `ContentUnavailableView` (and `ContentUnavailableView.search` inside `.searchable()`) styled with Bedrock tokens (`Colors.bg`, `Colors.accent` symbol tint, `.bedrockType(...)` for text) instead of custom empty-state stacks or ad-hoc `.font(.largeTitle.weight(.light))`.
- Floating chrome uses Liquid Glass (below). Content surfaces stay on Bedrock colours.
- Build a custom component only when no native control fits. It must support Dynamic Type, VoiceOver labels and traits, Reduce Motion, and both appearances, with a `#Preview` for light and one for dark.
- No hardcoded colours (`Color.blue`, `Color(red:…)`), magic-number paddings or corner radii outside `Space` / `Radius`.

### Liquid Glass

Apps on iOS 26 / macOS 26 or later use Liquid Glass for every floating control layer.

- **Where:** tab bars, toolbars and navigation bars, sidebars, floating buttons, toolbar search fields, and sheets at partial heights. Content (lists, cards, forms, reading text, photos) stays on Bedrock surfaces (`Colors.bg`, `Colors.bgSurface`) and scrolls under the glass.
- **System first:** standard `TabView`, `NavigationStack` / `NavigationSplitView`, `.toolbar`, `.searchable` and `.sheet` are glass on their own. Don't cover them with `.toolbarBackground(...)`, an opaque `.background` or a `.presentationBackground` colour.
- **Custom floating controls** use `.glassEffect()` (`.regular`, in a `Capsule` or `.rect(cornerRadius: Radius.lg)`). Group neighbouring glass controls in one `GlassEffectContainer` so they blend and morph together.
- **Floating control bars (iOS 26+ / macOS 26+):** attach custom floating Liquid Glass control bars with `.safeAreaBar(edge:)` instead of layering them in a `ZStack` or `.overlay` with guessed padding; it reserves space so content scrolls underneath with the system scroll-edge treatment. Fall back to `.safeAreaInset(edge:)` on earlier targets.
- **Buttons on glass:** `.buttonStyle(.glass)`, and `.buttonStyle(.glassProminent)` for the one primary action, which picks up `.tint(Colors.primary)`. Buttons inside content keep the content button styles above.
- **Tint sparingly:** only the primary action is tinted. Signal colours tint glass only to show state.
- **Never fake it:** on iOS 26 / macOS 26, no `.blur`, materials or translucent Bedrock colours standing in for glass, and never glass on glass.
- **Accessibility:** leave Reduce Transparency and Increase Contrast to the system. Check each glass screen with both on, in light and dark.
- **Older OS versions:** an app that also runs before iOS 26 / macOS 26 gates custom glass with `if #available(iOS 26, macOS 26, *)` and falls back to `.regularMaterial`.

### watchOS

- Bedrock's tokens build for watchOS. The watch is always dark: `Colors` resolve to their dark values, and `Colors.bg` is true black. Platters and cards use `Colors.bgSurface`.
- Words use the system font (SF Compact) at the watch's own text-style sizes; `.bedrockType` does this for any role without a family. Apply `.bedrockFontSet(FontSet.geist.monoOnly)` (or `.katagami.monoOnly`) at the watch app root, so `.numeric` styles keep the set's figures.
- Prefer the system's watch controls and layouts: `List`, `NavigationStack`, `TabView` with `.verticalPage`, `.toolbar`. watchOS 26 controls and toolbars are glass on their own; the Liquid Glass rules above apply. Keep one glanceable number per screen, in `.hero.numeric`.

## Testing (Swift)

- Use `TearPBT` (with Swift Testing or XCTest) for property-based tests and `TearHost` for model tests, added via the Git package dependency in tear's installation docs (never a local `path` dependency).

## Before you finish (Swift)

- The project builds, the relevant tests pass, and the SwiftUI Pro review is done on the files you touched.

## Never (Swift)

- Never write `Color.blue`, `Color(red:…)` or other raw colour literals.
- Never write `.font(.system(size:))` with a literal size.
- Never override `.bedrockType(...)` with ad-hoc `.fontWeight(...)`; let `TypeStyle` handle weight and Bold Text.
- Never use `.borderedProminent` inside `Form` or `List` for a primary Bedrock action; pair `Colors.onPrimary` on `Colors.primary` with `Radius.md` in a custom `ButtonStyle`.
- Never fake Liquid Glass with blur, materials or translucent colours, or hide system glass behind an opaque bar background.
