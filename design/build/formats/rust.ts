import { header } from '../model.ts';
import type { ColorValue, Model } from '../model.ts';

const snake = (name: string): string =>
  name
    .replaceAll('-', '_')
    .replaceAll(/([a-z])([A-Z])/g, '$1_$2')
    .toLowerCase();
const upper = (name: string): string => snake(name).toUpperCase();

const doc = (text: string, indent = '    '): string => (text ? `${indent}/// ${text}\n` : '');

const f32 = (n: number): string => (Number.isInteger(n) ? `${n}.0` : String(n));

const rgb = (hex: string): [number, number, number] => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
];

const rgbaExpr = (v: ColorValue): string => {
  const alphaByte = v.alpha === undefined ? 255 : Math.round(v.alpha * 255);
  if (v.ref) {
    const base = `palette::${upper(v.ref.ramp)}_${v.ref.step}`;
    return v.alpha === undefined ? base : `${base}.with_alpha_u8(${alphaByte})`;
  }
  const [r, g, b] = rgb(v.hex);
  return `Rgba::new(${r}, ${g}, ${b}, ${alphaByte})`;
};

/**
 * rust/src/generated.rs: zero-dependency Bedrock tokens for Rust / Rune apps.
 */
export const rust = (model: Model): string => {
  const scheme = (name: 'light' | 'dark'): string =>
    `/// Semantic colours for ${name} mode.\npub const ${name.toUpperCase()}: Colors = Colors {\n${model.colors
      .map((c) => `    ${snake(c.name)}: ${rgbaExpr(c.value[name])},`)
      .join('\n')}\n};`;

  const fontSets = model.fontSets
    .map((set) => {
      const byRole = new Map(set.roles.map((r) => [r.role, r.native]));
      return `${doc(set.description, '')}pub const ${upper(set.id)}: FontSet = FontSet {\n    id: ${JSON.stringify(set.id)},\n    sans: ${JSON.stringify(byRole.get('sans') ?? '')},\n    mono: ${JSON.stringify(byRole.get('mono') ?? '')},\n    serif: ${JSON.stringify(byRole.get('serif') ?? '')},\n};`;
    })
    .join('\n\n');

  return `// ${header('Bedrock design tokens.')}

use crate::Rgba;

/// Raw colour ramps, for charts, tags, avatars and illustration only.
pub mod palette {
    use crate::Rgba;

${model.palette
  .map((ramp) =>
    ramp.swatches
      .map((s) => {
        const [r, g, b] = rgb(s.hex);
        return `${doc(s.description)}    pub const ${upper(ramp.name)}_${s.step}: Rgba = Rgba::rgb(${r}, ${g}, ${b});`;
      })
      .join('\n'),
  )
  .join('\n\n')}
}

/// Semantic colours for one colour scheme.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct Colors {
${model.colors.map((c) => `${doc(c.description)}    pub ${snake(c.name)}: Rgba,`).join('\n')}
}

impl Colors {
    /// Returns the semantic colour set for the requested colour scheme.
    pub const fn for_scheme(dark: bool) -> &'static Self {
        if dark { &DARK } else { &LIGHT }
    }
}

${scheme('light')}

${scheme('dark')}

/// Spacing on a 4px grid.
pub mod space {
${model.space.map((s) => `${doc(s.description)}    pub const S${s.key}: f32 = ${f32(s.px)};`).join('\n')}
}

/// Corner radii in logical pixels.
pub mod radius {
${model.radius.map((r) => `${doc(r.description)}    pub const ${upper(r.key)}: f32 = ${f32(r.px)};`).join('\n')}
}

/// Type styles. Combine with the project's chosen \`FontSet\`.
pub mod type_styles {
    use crate::TypeStyle;

${model.type
  .map(
    (t) =>
      `${doc(t.description)}    pub const ${upper(t.name)}: TypeStyle = TypeStyle {\n        role: ${JSON.stringify(t.role)},\n        size: ${f32(t.size)},\n        line_height: ${f32(t.lineHeight)},\n        weight: ${t.weight},\n        tracking: ${f32(t.tracking)},\n    };`,
  )
  .join('\n\n')}
}

/// Font sets chosen per project.
pub mod fonts {
    use crate::FontSet;

${fontSets
  .split('\n')
  .map((line) => (line ? `    ${line}` : ''))
  .join('\n')}
}
`;
};
