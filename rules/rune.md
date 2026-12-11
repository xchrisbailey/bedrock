# Stack: Rune (Rust GUI and iOS)

## Toolchain: Rust and Cargo

- Format with `cargo fmt` and lint with `cargo clippy --all-targets -- -D warnings`.
- Fix clippy warnings rather than silencing them. Only add `#[allow(...)]` on a single item with a one-line reason.
- Keep `Cargo.lock` committed for apps. Pin **Rune** (https://github.com/anomalyco/rune) to an explicit git revision (`rev = "..."`) in `Cargo.toml` while it is pre-release.

## Fonts in Rune

- Bundle the chosen set's release files (Geist's GitHub release, or Katagami's) in the app assets and register them with Rune's text/font pipeline.
- Use the family names in `bedrock::fonts::GEIST` or `bedrock::fonts::KATAGAMI` (`.sans`, `.mono`, `.serif`) rather than hard-coding font names.

## Rune UI

- Add Bedrock as a Cargo dependency: `bedrock = { git = "https://github.com/xchrisbailey/bedrock" }`.
- Map Bedrock's semantic tokens (`bedrock::Colors::for_scheme(dark)`, `bedrock::space::*`, `bedrock::radius::*`, `bedrock::type_styles::*`) into the app's Rune theme / `rune-kit` `Kit` schema. Never write raw RGBA/hex colours, magic-number spacing or radii, or ad-hoc font sizes in UI code.
- Use `bedrock::palette::*` only for charts, tags, avatars and illustration.
- Prefer `rune-kit` components and Rune's analytic springs over rebuilding controls or hand-rolling animation timers.
- Honour system light/dark appearance and the platform's reduced-motion preference.
- **Headless verification:** run the app in Rune's headless mode to render screens to PNG (`--snap`), dump the element tree, and drive scripted inputs on the virtual clock. Verify layout, edge states (empty, loading, error, disabled), and both light and dark modes.

## Testing (Rune / Rust)

- Use `tear-pbt` (`#[tear_pbt::test]` under `cargo test`) for property-based tests and `tear-host` for model tests, added via the Git dependency from tear's installation docs (never a local `path =` dependency).

## Before you finish (Rune)

- `cargo fmt --check`, `cargo clippy --all-targets -- -D warnings`, `cargo test`, and any `tear` model tests pass.
- UI changes: headless PNG snapshot and element-tree verification done in both light and dark modes.

## Never (Rune)

- Never write raw RGBA/hex colour literals, magic-number spacing/radii, or ad-hoc font sizes outside Bedrock's tokens.
- Never silence clippy warnings without a scoped `#[allow(...)]` and a reason.
- Never commit a local `path =` dependency on `rune`, `tear` or `bedrock` in `Cargo.toml`.
