import { camel, header } from '../model.ts';
import type { ColorValue, Model, TypeStyle } from '../model.ts';

const banner = `// ${header('Bedrock design tokens.')}\n`;

const doc = (text: string, indent = '    '): string => (text ? `${indent}/// ${text}\n` : '');

const hex = (value: string): string => `0x${value.slice(1).toUpperCase()}`;

const colorValue = (v: ColorValue): string => {
  const opacity = v.alpha === undefined ? '' : String(v.alpha);
  if (v.ref) {
    return `Palette.${v.ref.ramp}${v.ref.step}${opacity && `.opacity(${opacity})`}`;
  }
  return `Color(bedrockHex: ${hex(v.hex)}${opacity && `, opacity: ${opacity}`})`;
};

const weights = new Map([
  [100, '.ultraLight'],
  [200, '.thin'],
  [300, '.light'],
  [400, '.regular'],
  [500, '.medium'],
  [600, '.semibold'],
  [700, '.bold'],
  [800, '.heavy'],
  [900, '.black'],
]);

const weight = (style: TypeStyle): string => {
  const value = weights.get(style.weight);
  if (!value) {
    throw new Error(`Type style ${style.name}: no SwiftUI weight for ${style.weight}`);
  }
  return value;
};

/** Palette.swift: raw ramps, for charts, tags, avatars and illustration only. */
export const swiftPalette = (model: Model): string =>
  `${banner}
import SwiftUI

/// Raw colour ramps. App UI uses \`Colors\`; ramps are for charts, tags, avatars and illustration.
public enum Palette {
${model.palette
  .map((ramp) =>
    ramp.swatches
      .map((s) => `${doc(s.description)}    public static let ${ramp.name}${s.step} = Color(bedrockHex: ${hex(s.hex)})`)
      .join('\n'),
  )
  .join('\n\n')}

    /// The ramps, for iterating or picking one by name: \`Palette.ramp(.teal)[600]\`.
    public enum Hue: String, CaseIterable, Sendable {
        case ${model.palette.map((ramp) => ramp.name).join(', ')}
    }

    /// The steps every ramp has.
    public static let steps = [${(model.palette[0]?.swatches ?? []).map((s) => s.step).join(', ')}]

    /// All swatches of one ramp, by step.
    public static func ramp(_ hue: Hue) -> [Int: Color] {
        switch hue {
${model.palette
  .map(
    (ramp) =>
      `        case .${ramp.name}: [${ramp.swatches.map((s) => `${s.step}: ${ramp.name}${s.step}`).join(', ')}]`,
  )
  .join('\n')}
        }
    }
}
`;

/** Colors.swift: semantic colours that follow the system appearance. */
export const swiftColors = (model: Model): string => `${banner}
import SwiftUI

/// Semantic colours. Each one resolves to its light or dark value from the current appearance.
/// Apple Watch is always dark, and uses its own value where a token has one.
public enum Colors {
${model.colors
  .map((c) => {
    const watchOS = c.watchOS ? `, watchOS: ${colorValue(c.watchOS)}` : '';
    return `${doc(c.description)}    public static let ${camel(c.name)} = Color(light: ${colorValue(c.value.light)}, dark: ${colorValue(c.value.dark)}${watchOS})`;
  })
  .join('\n')}
}
`;

/** Tokens.swift: spacing, radius, type styles and font sets. */
export const swiftTokens = (model: Model): string => `${banner}
import SwiftUI

/// Spacing on a 4pt grid.
public enum Space {
${model.space.map((s) => `${doc(s.description)}    public static let s${s.key}: CGFloat = ${String(s.px)}`).join('\n')}
}

/// Corner radii.
public enum Radius {
${model.radius.map((r) => `${doc(r.description)}    public static let ${camel(r.key)}: CGFloat = ${String(r.px)}`).join('\n')}
}

public extension TypeStyle {
${model.type
  .map(
    (t) =>
      `${doc(t.description)}    static let ${camel(t.name)} = TypeStyle(name: "${t.name}", role: .${t.role}, size: ${String(t.size)}, lineHeight: ${String(t.lineHeight)}, weight: ${weight(t)}, tracking: ${String(t.tracking)}, textStyle: .${t.dynamicType})`,
  )
  .join('\n')}

    /// Every type style, in scale order.
    static let all: [TypeStyle] = [${model.type.map((t) => `.${camel(t.name)}`).join(', ')}]
}

public extension FontSet {
${model.fontSets
  .map((set) => {
    const roles = set.roles.filter((r) => ['sans', 'mono', 'serif'].includes(r.role));
    const extras = set.roles.filter((r) => !['sans', 'mono', 'serif'].includes(r.role));
    const args = roles.map((r) => `${r.role}: "${r.native}"`);
    const extra = extras.length ? `, extras: [${extras.map((r) => `"${r.role}": "${r.native}"`).join(', ')}]` : '';
    return `${doc(set.description)}    static let ${camel(set.id)} = FontSet(id: "${set.id}", ${args.join(', ')}${extra})`;
  })
  .join('\n')}
}
`;
