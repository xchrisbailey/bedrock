/**
 * Turns Style Dictionary's resolved tokens into a small typed model that every
 * output format reads. Formats never touch Style Dictionary directly, so adding
 * a platform means writing one function from `Model` to a string.
 */
import type { Dictionary, TransformedToken } from 'style-dictionary/types';

export type ColorScheme = 'light' | 'dark';
export const colorSchemes: ReadonlyArray<ColorScheme> = ['light', 'dark'];

export interface ColorValue {
  /** Lowercase `#rrggbb`. */
  hex: string;
  /** The palette swatch this value points at, when it is a reference. */
  ref?: { ramp: string; step: string };
  /** Opacity between 0 and 1, from `$extensions.bedrock.alpha`. Absent when opaque. */
  alpha?: number;
}

export interface Swatch {
  step: string;
  hex: string;
  description: string;
}

export interface Ramp {
  name: string;
  swatches: Array<Swatch>;
}

export interface SemanticColor {
  name: string;
  description: string;
  value: Record<ColorScheme, ColorValue>;
  /** Apple Watch's value, from `$extensions.bedrock.watchOS`. The watch is always dark, so without one it uses `dark`. */
  watchOS?: ColorValue;
}

export interface Dimension {
  key: string;
  px: number;
  description: string;
}

export interface FontRole {
  role: string;
  stack: Array<string>;
  description: string;
}

export interface FontSetRole extends FontRole {
  /** Family name to register on iOS, macOS, Android and Expo. */
  native: string;
}

export interface FontSet {
  id: string;
  description: string;
  roles: Array<FontSetRole>;
}

export interface TypeStyle {
  name: string;
  description: string;
  /** Font role from `font` (`sans`, `mono`, `serif`). */
  role: string;
  size: number;
  lineHeight: number;
  weight: number;
  tracking: number;
  /** The SwiftUI text style this style scales with under Dynamic Type. */
  dynamicType: string;
}

export interface Model {
  palette: Array<Ramp>;
  colors: Array<SemanticColor>;
  space: Array<Dimension>;
  radius: Array<Dimension>;
  fonts: Array<FontRole>;
  fontSets: Array<FontSet>;
  type: Array<TypeStyle>;
}

/** A parsed JSON value. Token files are parsed into this before anything reads them. */
export type Json = string | number | boolean | null | Array<Json> | { [key: string]: Json };
export type JsonObject = { [key: string]: Json };

/** Validates a value from Style Dictionary or a token file as JSON. */
export const toJson = (value: unknown): Json => {
  if (value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
    return value;
  }
  if (Array.isArray(value)) {
    return value.map((item) => toJson(item));
  }
  if (typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, toJson(item)]));
  }
  throw new Error(`Expected JSON, got ${typeof value}`);
};

export const isObject = (value: Json | undefined): value is JsonObject =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const fail = (token: TransformedToken, message: string): never => {
  throw new Error(`Token ${token.path.join('.')}: ${message}`);
};

const hexPattern = /^#[0-9a-f]{6}$/;

const toHex = (token: TransformedToken, value: Json | undefined): string => {
  if (typeof value !== 'string') {
    return fail(token, `expected a hex colour, got ${JSON.stringify(value)}`);
  }
  const hex = value.toLowerCase();
  return hexPattern.test(hex) ? hex : fail(token, `expected #rrggbb, got ${value}`);
};

/** Rejects an opacity that would silently produce an opaque or invisible colour. */
const toAlpha = (token: TransformedToken, value: Json): number =>
  typeof value === 'number' && value > 0 && value < 1
    ? value
    : fail(token, `$extensions.bedrock.alpha must be a number between 0 and 1, got ${JSON.stringify(value)}`);

const toColor = (
  token: TransformedToken,
  value: Json | undefined,
  original: Json | undefined,
  alpha: number | undefined,
): ColorValue => {
  const color: ColorValue = { hex: toHex(token, value) };
  if (alpha !== undefined) {
    color.alpha = alpha;
  }
  const match = typeof original === 'string' ? /^\{palette\.([a-z]+)\.(\d+)\}$/.exec(original) : null;
  if (match?.[1] && match[2]) {
    color.ref = { ramp: match[1], step: match[2] };
  }
  return color;
};

const toPx = (token: TransformedToken, value: Json | undefined): number => {
  if (typeof value === 'number') {
    return value;
  }
  const match = typeof value === 'string' ? /^(-?\d+(?:\.\d+)?)px$/.exec(value) : null;
  return match?.[1] ? Number(match[1]) : fail(token, `expected a px value, got ${JSON.stringify(value)}`);
};

/** References inside a font stack resolve to nested arrays; flatten and de-duplicate them. */
const flatten = (value: Json): Array<Json> => (Array.isArray(value) ? value.flatMap(flatten) : [value]);

const toStack = (token: TransformedToken, value: Json): Array<string> => {
  const stack = flatten(value);
  if (!stack.every((family) => typeof family === 'string')) {
    return fail(token, 'font stacks must be strings');
  }
  return [...new Set(stack)];
};

const description = (token: TransformedToken): string => {
  const text = toJson(token.$description ?? null);
  return typeof text === 'string' ? text : '';
};

const optionalExtension = (token: TransformedToken, key: string): Json | undefined => {
  const extensions = toJson(token.$extensions ?? null);
  const bedrock = isObject(extensions) ? extensions.bedrock : undefined;
  return isObject(bedrock) ? bedrock[key] : undefined;
};

const extension = (token: TransformedToken, key: string): string => {
  const value = optionalExtension(token, key);
  return typeof value === 'string' ? value : fail(token, `missing $extensions.bedrock.${key}`);
};

export const buildModel = (dictionary: Dictionary): Model => {
  const model: Model = { palette: [], colors: [], space: [], radius: [], fonts: [], fontSets: [], type: [] };
  const ramps = new Map<string, Ramp>();
  const sets = new Map<string, FontSet>();

  for (const token of dictionary.allTokens) {
    const [group, ...rest] = token.path;
    const value = toJson(token.$value);
    const original = toJson(token.original.$value);

    switch (group) {
      case 'palette': {
        const [ramp, step] = rest;
        if (!ramp || !step) {
          return fail(token, 'palette tokens are palette.<ramp>.<step>');
        }
        const entry = ramps.get(ramp) ?? { name: ramp, swatches: [] };
        ramps.set(ramp, entry);
        entry.swatches.push({ step, hex: toHex(token, value), description: description(token) });
        break;
      }
      case 'color': {
        if (!isObject(value) || !isObject(original)) {
          return fail(token, 'semantic colours need { "light": …, "dark": … }');
        }
        // One opacity covers every scheme: the alias stays in `$value`, so the colour still follows its ramp.
        const opacity = optionalExtension(token, 'alpha');
        const alpha = opacity === undefined ? undefined : toAlpha(token, opacity);
        const color: SemanticColor = {
          name: rest.join('-'),
          description: description(token),
          value: {
            light: toColor(token, value.light, original.light, alpha),
            dark: toColor(token, value.dark, original.dark, alpha),
          },
        };
        const watchOS = optionalExtension(token, 'watchOS');
        if (watchOS !== undefined) {
          color.watchOS = toColor(token, watchOS, watchOS, alpha);
        }
        model.colors.push(color);
        break;
      }
      case 'space':
      case 'radius': {
        model[group].push({ key: rest.join('-'), px: toPx(token, value), description: description(token) });
        break;
      }
      case 'font': {
        model.fonts.push({ role: rest.join('-'), stack: toStack(token, value), description: description(token) });
        break;
      }
      case 'fontSet': {
        const [id, role] = rest;
        if (!id || !role) {
          return fail(token, 'font set tokens are fontSet.<set>.<role>');
        }
        const entry = sets.get(id) ?? { id, description: '', roles: [] };
        sets.set(id, entry);
        entry.roles.push({
          role,
          stack: toStack(token, value),
          native: extension(token, 'native'),
          description: description(token),
        });
        break;
      }
      case 'type': {
        if (!isObject(value) || !isObject(original)) {
          return fail(token, 'type styles are typography composites');
        }
        const family = original.fontFamily;
        const role = typeof family === 'string' ? /^\{font\.(\w+)\}$/.exec(family)?.[1] : undefined;
        const weight = value.fontWeight;
        model.type.push({
          name: rest.join('-'),
          description: description(token),
          role: role ?? fail(token, 'fontFamily must reference a role, such as {font.sans}'),
          size: toPx(token, value.fontSize),
          lineHeight: toPx(token, value.lineHeight),
          weight: typeof weight === 'number' ? weight : fail(token, 'fontWeight must be a number'),
          tracking: toPx(token, value.letterSpacing),
          dynamicType: extension(token, 'dynamicType'),
        });
        break;
      }
      default:
        return fail(token, `unknown top-level group "${group}"`);
    }
  }

  model.palette = [...ramps.values()];
  model.fontSets = [...sets.values()];
  return model;
};

/** Attaches group-level `$description`s (Style Dictionary drops them) to font sets. */
export const describeFontSets = (model: Model, source: Json): Model => {
  const groups = isObject(source) && isObject(source.fontSet) ? source.fontSet : {};
  for (const set of model.fontSets) {
    const group = groups[set.id];
    if (isObject(group) && typeof group.$description === 'string') {
      set.description = group.$description;
    }
  }
  return model;
};

// Naming helpers shared by formats.

/** `#rrggbb`, or `#rrggbbaa` for a translucent colour. */
export const hexString = ({ hex, alpha }: ColorValue): string =>
  alpha === undefined
    ? hex
    : `${hex}${Math.round(alpha * 255)
        .toString(16)
        .padStart(2, '0')}`;

/** `bg-surface` → `bgSurface`, `title1` → `title1`. */
export const camel = (name: string): string => name.replaceAll(/-([a-z0-9])/g, (_, char: string) => char.toUpperCase());

/** `bg-surface` → `BgSurface`. */
export const pascal = (name: string): string => {
  const value = camel(name);
  return value.charAt(0).toUpperCase() + value.slice(1);
};

/** Quotes a CSS font stack: generic families stay bare, everything else is quoted. */
const genericFamilies = new Set([
  'serif',
  'sans-serif',
  'monospace',
  'cursive',
  'fantasy',
  'system-ui',
  'ui-serif',
  'ui-sans-serif',
  'ui-monospace',
  'ui-rounded',
  '-apple-system',
  'BlinkMacSystemFont',
]);
export const cssStack = (stack: Array<string>): string =>
  stack.map((family) => (genericFamilies.has(family) ? family : `"${family}"`)).join(', ');

/** px → rem at a 16px root, trimmed. */
export const rem = (px: number): string => (px === 0 ? '0' : `${Number((px / 16).toFixed(4))}rem`);

export const header = (comment: string): string =>
  `${comment} Generated by \`npm run build\` from design/tokens. Do not edit by hand.`;
