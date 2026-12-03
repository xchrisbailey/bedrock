/**
 * Builds every platform output from design/tokens.
 *
 *   npm run build
 *
 * Style Dictionary reads and resolves the DTCG source. The contrast pairs in
 * design/contrast.json are checked first, and the build stops if one fails.
 * Then each format in ./formats turns the resolved tokens into one file. To add
 * a platform, write a format and add an entry to `outputs` below.
 */
import { readFile } from 'node:fs/promises';

import StyleDictionary from 'style-dictionary';
import type { Dictionary } from 'style-dictionary/types';

import { checkContrast, describeResult, parseContrastSpec } from './contrast.ts';
import { compose } from './formats/compose.ts';
import { css } from './formats/css.ts';
import { dtcg } from './formats/dtcg.ts';
import { dts, js } from './formats/js.ts';
import { ratstack } from './formats/ratstack.ts';
import { swiftColors, swiftPalette, swiftTokens } from './formats/swift.ts';
import { tailwind } from './formats/tailwind.ts';
import { buildModel, describeFontSets, toJson } from './model.ts';
import type { Model } from './model.ts';

const root = new URL('../../', import.meta.url).pathname;

const readJson = async (path: string) => toJson(JSON.parse(await readFile(`${root}${path}`, 'utf8')));
const fontSource = await readJson('design/tokens/font.json');
const contrastSpec = parseContrastSpec(await readJson('design/contrast.json'));
const model = (dictionary: Dictionary): Model => describeFontSets(buildModel(dictionary), fontSource);

/** Output file (relative to the repo root) → how to write it. */
const outputs = {
  'dist/web/design.css': (d) => css(model(d)),
  'dist/web/design.tailwind.css': (d) => tailwind(model(d)),
  'dist/web/design.ratstack.css': (d) => ratstack(model(d)),
  'dist/web/tokens.js': (d) => js(model(d)),
  'dist/web/tokens.d.ts': (d) => dts(model(d)),
  'dist/android/BedrockTokens.kt': (d) => compose(model(d)),
  'dist/tokens.dtcg.json': dtcg,
  'swift/Sources/Bedrock/Generated/Palette.swift': (d) => swiftPalette(model(d)),
  'swift/Sources/Bedrock/Generated/Colors.swift': (d) => swiftColors(model(d)),
  'swift/Sources/Bedrock/Generated/Tokens.swift': (d) => swiftTokens(model(d)),
} satisfies Record<string, (dictionary: Dictionary) => string>;

for (const [destination, write] of Object.entries(outputs)) {
  StyleDictionary.registerFormat({ name: destination, format: ({ dictionary }) => write(dictionary) });
}

const sd = new StyleDictionary({
  source: [`${root}design/tokens/**/*.json`],
  log: { verbosity: 'default', warnings: 'error' },
  platforms: {
    bedrock: {
      // Formats read raw resolved values; only names are transformed, to keep them unique.
      transforms: ['name/kebab'],
      buildPath: root,
      files: Object.keys(outputs).map((destination) => ({ destination, format: destination })),
    },
  },
});

const resolved = model(await sd.getPlatformTokens('bedrock'));

const failures = checkContrast(resolved, contrastSpec.pairs).filter((r) => !r.pass);
if (failures.length > 0) {
  throw new Error(`Contrast check failed:\n${failures.map((r) => `  ${describeResult(r)}`).join('\n')}`);
}
for (const gap of contrastSpec.knownGaps) {
  for (const r of checkContrast(resolved, [gap]).filter((result) => !result.pass)) {
    console.warn(`Known contrast gap, ${describeResult(r)}. ${gap.note}`);
  }
}

await sd.buildAllPlatforms();
