/**
 * WCAG contrast checks for the pairs in design/contrast.json. The build fails
 * when a pair drops below its minimum; known gaps are reported only.
 */
import { colorSchemes, isObject } from './model.ts';
import type { ColorScheme, Json, Model } from './model.ts';

export interface ContrastPair {
  foreground: string;
  background: string;
  minimum: number;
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

const luminance = (hex: string): number => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG 2 contrast ratio between two `#rrggbb` colours. */
export const contrast = (a: string, b: string): number => {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].toSorted((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const toPair = (value: Json | undefined): ContrastPair => {
  if (Array.isArray(value)) {
    const [foreground, background, minimum] = value;
    if (typeof foreground === 'string' && typeof background === 'string' && typeof minimum === 'number') {
      return { foreground, background, minimum };
    }
  }
  throw new Error(`contrast.json: expected [foreground, background, minimum], got ${JSON.stringify(value)}`);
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
      const ratio = contrast(lookup(pair.foreground)[scheme].hex, lookup(pair.background)[scheme].hex);
      return { ...pair, scheme, ratio, pass: ratio >= pair.minimum };
    }),
  );
};

export const describeResult = (r: ContrastResult): string =>
  `${r.scheme}: ${r.foreground} on ${r.background} is ${r.ratio.toFixed(2)}:1 (needs ${r.minimum}:1)`;
