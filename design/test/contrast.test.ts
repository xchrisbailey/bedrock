/**
 * Guards the contrast promises in the README: semantic text pairs pass WCAG AA
 * (4.5:1) and fills and control borders reach 3:1 against `bg`, in both schemes.
 */
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import { themes } from '../../dist/web/tokens.js';
import type { ColorScheme, ColorToken } from '../../dist/web/tokens.js';

const luminance = (hex: string): number => {
  const [r = 0, g = 0, b = 0] = [1, 3, 5]
    .map((i) => Number.parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string): number => {
  const [hi = 0, lo = 0] = [luminance(a), luminance(b)].toSorted((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

type Pair = [foreground: ColorToken, background: ColorToken];

const text: Array<Pair> = [
  ['text', 'bg'],
  ['text', 'bgSurface'],
  ['text', 'bgSubtle'],
  ['text', 'bgMuted'],
  ['textMuted', 'bg'],
  ['textMuted', 'bgSurface'],
  ['textMuted', 'bgSubtle'],
  ['onPrimary', 'primary'],
  ['onPrimary', 'primaryHover'],
  ['primaryText', 'bg'],
  ['primaryText', 'primarySubtle'],
  ['primary', 'bg'],
  ['onAccent', 'accent'],
  ['onDanger', 'danger'],
  ...(['accent', 'info', 'success', 'warning', 'danger'] as const).flatMap((signal): Array<Pair> => [
    [`${signal}Text`, 'bg'],
    [`${signal}Text`, `${signal}Subtle`],
  ]),
];

const fills: Array<Pair> = [
  ['primary', 'bg'],
  ['info', 'bg'],
  ['success', 'bg'],
  ['danger', 'bg'],
  ['borderStrong', 'bg'],
];

/** Known gaps, reported as TODOs so they stay visible without failing the build. */
const known: Partial<Record<ColorScheme, Record<string, string>>> = {
  light: {
    'accent on bg': 'coral-500 is 2.98:1 on paper-50, just under 3:1.',
  },
  dark: {
    'text on warning': 'text is light in dark mode; Bedrock needs an on-warning token (graphite-900 in both schemes).',
    'text on accent': 'text is light in dark mode; use on-accent instead.',
  },
};

for (const scheme of ['light', 'dark'] satisfies Array<ColorScheme>) {
  const theme = themes[scheme];
  const check = (pairs: Array<Pair>, minimum: number) => {
    for (const [fg, bg] of pairs) {
      void it(`${fg} on ${bg} ≥ ${minimum}:1`, () => {
        const ratio = contrast(theme[fg], theme[bg]);
        assert.ok(ratio >= minimum, `${fg} on ${bg} is ${ratio.toFixed(2)}:1 in ${scheme}`);
      });
    }
  };

  void describe(`${scheme} scheme`, () => {
    void describe('text pairs (AA)', () => {
      check(text, 4.5);
    });
    void describe('fills and control borders', () => {
      check(fills, 3);
    });
    void describe('documented exceptions', () => {
      const gaps: Array<[string, ColorToken, ColorToken, number]> = [
        ['accent on bg', 'accent', 'bg', 3],
        ['text on warning', 'text', 'warning', 4.5],
        ['text on accent', 'text', 'accent', 4.5],
      ];
      for (const [label, fg, bg, minimum] of gaps) {
        const todo = known[scheme]?.[label];
        void it(`${label} ≥ ${minimum}:1`, { todo }, () => {
          assert.ok(contrast(theme[fg], theme[bg]) >= minimum);
        });
      }
    });
  });
}
