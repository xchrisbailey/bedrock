/**
 * Checks every pair in design/contrast.json against the built themes, in both
 * colour schemes. Known gaps are reported as TODOs so they stay visible.
 */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

import { themes } from '../../dist/web/tokens.js';
import type { ColorScheme, ColorToken } from '../../dist/web/tokens.js';
import { contrast, parseContrastSpec } from '../build/contrast.ts';
import type { ContrastPair } from '../build/contrast.ts';
import { camel, toJson } from '../build/model.ts';

const spec = parseContrastSpec(
  toJson(JSON.parse(await readFile(new URL('../contrast.json', import.meta.url), 'utf8'))),
);

const isColorToken = (name: string): name is ColorToken => name in themes.light;

const ratio = (scheme: ColorScheme, { foreground, background, backdrop }: ContrastPair): number => {
  const fg = camel(foreground);
  const bg = camel(background);
  assert.ok(isColorToken(fg) && isColorToken(bg), `unknown colour in ${foreground} on ${background}`);
  return contrast(themes[scheme][fg], themes[scheme][bg], backdrop);
};

for (const scheme of ['light', 'dark'] satisfies Array<ColorScheme>) {
  void describe(`${scheme} scheme`, () => {
    for (const pair of spec.pairs) {
      const over = pair.backdrop ? ` over ${pair.backdrop}` : '';
      void it(`${pair.foreground} on ${pair.background}${over} ≥ ${pair.minimum}:1`, () => {
        const value = ratio(scheme, pair);
        assert.ok(value >= pair.minimum, `${value.toFixed(2)}:1`);
      });
    }
    for (const gap of spec.knownGaps) {
      const todo = ratio(scheme, gap) < gap.minimum ? gap.note : undefined;
      void it(`known gap: ${gap.foreground} on ${gap.background} ≥ ${gap.minimum}:1`, { todo }, () => {
        assert.ok(ratio(scheme, gap) >= gap.minimum);
      });
    }
  });
}

void describe('translucent colours', () => {
  void it('composites the background over its backdrop', () => {
    // Half-opaque black over white is mid grey, so white on it matches white on #808080 (to within a channel step).
    assert.ok(Math.abs(contrast('#ffffff', '#00000080', '#ffffff') - contrast('#ffffff', '#7f7f7f')) < 0.001);
  });

  void it('refuses a translucent background without a backdrop', () => {
    assert.throws(() => contrast('#ffffff', '#00000080'), /needs a backdrop/);
  });
});
