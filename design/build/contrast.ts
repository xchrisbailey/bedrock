/**
 * WCAG contrast checks for the pairs in design/contrast.json. The build fails
 * when a pair drops below its minimum; known gaps are reported only.
 */
import { colorSchemes, hexString, isObject } from './model.ts';
import type { ColorScheme, Json, Model } from './model.ts';

export interface ContrastPair {
  foreground: string;
  background: string;
  minimum: number;
  /** Opaque `#rrggbb` behind a translucent background, such as the lightest or darkest photo. */
  backdrop?: string;
}

export interface ContrastSpec {
  pairs: Array<ContrastPair>;
  knownGaps: Array<ContrastPair & { note: string }>;
}

export interface ContrastResult extends ContrastPair {
  scheme: ColorScheme;
  ratio: number;
  pass: boolean;
}

type Rgb = [number, number, number];

interface Rgba {
  rgb: Rgb;
  alpha: number;
}

/** Splits `#rrggbb` or `#rrggbbaa` into 0–255 channels and an opacity. */
const parseColor = (color: string): Rgba => {
  const channel = (i: number): number => Number.parseInt(color.slice(i, i + 2), 16);
  return { rgb: [channel(1), channel(3), channel(5)], alpha: color.length === 9 ? channel(7) / 255 : 1 };
};

/** Source-over blending in gamma-encoded sRGB, which is how browsers and the platforms composite. */
const composite = ({ rgb, alpha }: Rgba, under: Rgb): Rgb => {
  const mix = (i: 0 | 1 | 2): number => rgb[i] * alpha + under[i] * (1 - alpha);
  return [mix(0), mix(1), mix(2)];
};

const linear = (value: number): number => {
  const c = value / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
};

const luminance = (rgb: Rgb): number => {
  return 0.2126 * linear(rgb[0]) + 0.7152 * linear(rgb[1]) + 0.0722 * linear(rgb[2]);
};

/**
 * WCAG 2 contrast ratio of `foreground` on `background`, each `#rrggbb` or
 * `#rrggbbaa`. A translucent background needs the opaque `backdrop` it sits
 * on; without one the ratio is undefined, so this throws.
 */
export const contrast = (foreground: string, background: string, backdrop?: string): number => {
  const bg = parseColor(background);
  if (bg.alpha < 1 && backdrop === undefined) {
    throw new Error(`contrast.json: translucent background ${background} needs a backdrop`);
  }
  const under = composite(bg, parseColor(backdrop ?? background).rgb);
  const over = composite(parseColor(foreground), under);
  const [hi = 0, lo = 0] = [luminance(over), luminance(under)].toSorted((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const toPair = (value: Json | undefined): ContrastPair => {
  if (Array.isArray(value)) {
    const [foreground, background, minimum, backdrop] = value;
    if (typeof foreground === 'string' && typeof background === 'string' && typeof minimum === 'number') {
      if (backdrop === undefined) {
        return { foreground, background, minimum };
      }
      if (typeof backdrop === 'string' && /^#[0-9a-f]{6}$/.test(backdrop)) {
        return { foreground, background, minimum, backdrop };
      }
    }
  }
  throw new Error(`contrast.json: expected [foreground, background, minimum, backdrop?], got ${JSON.stringify(value)}`);
};

export const parseContrastSpec = (source: Json): ContrastSpec => {
  if (!isObject(source) || !Array.isArray(source.pairs)) {
    throw new Error('contrast.json: expected { "pairs": [...] }');
  }
  const gaps = Array.isArray(source.knownGaps) ? source.knownGaps : [];
  return {
    pairs: source.pairs.map((pair) => toPair(pair)),
    knownGaps: gaps.map((gap) => {
      if (!isObject(gap) || typeof gap.note !== 'string') {
        throw new Error('contrast.json: known gaps are { "pair": [...], "note": "..." }');
      }
      return { ...toPair(gap.pair), note: gap.note };
    }),
  };
};

/** Checks each pair in both colour schemes. Throws on a colour name that doesn't exist. */
export const checkContrast = (model: Model, pairs: Array<ContrastPair>): Array<ContrastResult> => {
  const colors = new Map(model.colors.map((c) => [c.name, c.value]));
  const lookup = (name: string) => {
    const value = colors.get(name);
    if (!value) {
      throw new Error(`contrast.json: no semantic colour "${name}"`);
    }
    return value;
  };
  return pairs.flatMap((pair) =>
    colorSchemes.map((scheme) => {
      const ratio = contrast(
        hexString(lookup(pair.foreground)[scheme]),
        hexString(lookup(pair.background)[scheme]),
        pair.backdrop,
      );
      return { ...pair, scheme, ratio, pass: ratio >= pair.minimum };
    }),
  );
};

export const describeResult = (r: ContrastResult): string =>
  `${r.scheme}: ${r.foreground} on ${r.background}${r.backdrop ? ` over ${r.backdrop}` : ''} is ${r.ratio.toFixed(2)}:1 (needs ${r.minimum}:1)`;
