import { camel, colorSchemes, cssStack, header, hexString } from '../model.ts';
import type { Model } from '../model.ts';

type Json = string | number | boolean | null | Array<Json> | { [key: string]: Json };

/** The object behind `bedrock/tokens`, for React, React Native and Expo. */
const tokens = (model: Model) => {
  const palette = Object.fromEntries(
    model.palette.map((ramp) => [ramp.name, Object.fromEntries(ramp.swatches.map((s) => [s.step, s.hex]))]),
  );
  const themes = Object.fromEntries(
    colorSchemes.map((scheme) => [
      scheme,
      Object.fromEntries(model.colors.map((c) => [camel(c.name), hexString(c.value[scheme])])),
    ]),
  );
  const cssVars = {
    colors: Object.fromEntries(model.colors.map((c) => [camel(c.name), `var(--bedrock-${c.name})`])),
    palette: Object.fromEntries(
      model.palette.map((ramp) => [
        ramp.name,
        Object.fromEntries(ramp.swatches.map((s) => [s.step, `var(--bedrock-${ramp.name}-${s.step})`])),
      ]),
    ),
    space: Object.fromEntries(model.space.map((s) => [s.key, `var(--bedrock-space-${s.key})`])),
    radius: Object.fromEntries(model.radius.map((r) => [r.key, `var(--bedrock-radius-${r.key})`])),
    fonts: Object.fromEntries(model.fonts.map((f) => [f.role, `var(--bedrock-font-${f.role})`])),
  };
  const space = Object.fromEntries(model.space.map((s) => [s.key, s.px]));
  const radius = Object.fromEntries(model.radius.map((r) => [r.key, r.px]));
  const type = Object.fromEntries(
    model.type.map((t) => [
      t.name,
      {
        fontRole: t.role,
        fontSize: t.size,
        lineHeight: t.lineHeight,
        // React Native wants weights as strings.
        fontWeight: String(t.weight),
        letterSpacing: t.tracking,
      },
    ]),
  );
  const fonts = {
    system: { web: Object.fromEntries(model.fonts.map((f) => [f.role, cssStack(f.stack)])) },
    ...Object.fromEntries(
      model.fontSets.map((set) => [
        set.id,
        {
          web: Object.fromEntries(set.roles.map((r) => [r.role, cssStack(r.stack)])),
          native: Object.fromEntries(set.roles.map((r) => [r.role, r.native])),
        },
      ]),
    ),
  };
  // `color` is the semantic half of cssVars: theme-switching colours for web styles with no re-render.
  return { palette, themes, color: cssVars.colors, cssVars, space, radius, type, fonts } satisfies Record<string, Json>;
};

const banner = `// ${header('Bedrock design tokens.')}\n`;

export const js = (model: Model): string =>
  banner +
  Object.entries(tokens(model))
    .map(([name, value]) => `export const ${name} = ${JSON.stringify(value, null, 2)};\n`)
    .join('\n');

const key = (name: string): string => (/^[A-Za-z_$][\w$]*$/.test(name) ? name : JSON.stringify(name));

/** Prints a JSON value as a readonly literal type, so `themes.light.bg` is typed as its exact hex. */
const literalType = (value: Json, indent = ''): string => {
  if (Array.isArray(value)) {
    return `readonly [${value.map((item) => literalType(item, indent)).join(', ')}]`;
  }
  if (value !== null && typeof value === 'object') {
    const inner = `${indent}  `;
    const fields = Object.entries(value).map(
      ([name, item]) => `${inner}readonly ${key(name)}: ${literalType(item, inner)};`,
    );
    return `{\n${fields.join('\n')}\n${indent}}`;
  }
  return JSON.stringify(value);
};

export const dts = (model: Model): string =>
  banner +
  Object.entries(tokens(model))
    .map(([name, value]) => `export declare const ${name}: ${literalType(value)};\n`)
    .join('\n') +
  [
    '',
    'export type ColorScheme = keyof typeof themes;',
    'export type ThemeColors = (typeof themes)[ColorScheme];',
    'export type ColorToken = keyof ThemeColors;',
    'export type Ramp = keyof typeof palette;',
    'export type SpaceToken = keyof typeof space;',
    'export type RadiusToken = keyof typeof radius;',
    'export type TypeToken = keyof typeof type;',
    "export type FontSet = Exclude<keyof typeof fonts, 'system'>;",
    'export type FontSetName = keyof typeof fonts;',
    'export type Hue = Ramp;',
    'export type Step = keyof (typeof palette)[Hue];',
    'export type ThemeName = ColorScheme;',
    'export type SemanticColor = ColorToken;',
    '',
  ].join('\n');
