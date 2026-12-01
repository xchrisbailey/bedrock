/** Compiles the generated Tailwind theme and checks which utilities exist. */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

import { compile } from '@tailwindcss/node';

const web = new URL('../../dist/web/', import.meta.url).pathname;

const build = async (candidates: Array<string>): Promise<string> => {
  const input = ['@import "tailwindcss";', await readFile(`${web}design.tailwind.css`, 'utf8')].join('\n');
  const compiler = await compile(input, { base: web, onDependency: () => {} });
  return compiler.build(candidates);
};

void describe('design.tailwind.css', () => {
  void it('generates Bedrock utilities that read design.css variables', async () => {
    const css = await build([
      'bg-bg',
      'text-text-muted',
      'border-border-strong',
      'bg-teal-500',
      'rounded-md',
      'font-mono',
    ]);
    for (const expected of [
      'background-color: var(--bedrock-bg)',
      'color: var(--bedrock-text-muted)',
      'border-color: var(--bedrock-border-strong)',
      'background-color: var(--bedrock-teal-500)',
      'border-radius: var(--bedrock-radius-md)',
      'font-family: var(--bedrock-font-mono)',
    ]) {
      assert.ok(css.includes(expected), `missing "${expected}"`);
    }
  });

  void it('maps type styles to size, line height, tracking and weight', async () => {
    const css = await build(['text-body']);
    for (const expected of [
      'font-size: var(--bedrock-type-body-size)',
      'line-height: var(--tw-leading, var(--bedrock-type-body-line-height))',
      'letter-spacing: var(--tw-tracking, var(--bedrock-type-body-tracking))',
      'font-weight: var(--tw-font-weight, var(--bedrock-type-body-weight))',
    ]) {
      assert.ok(css.includes(expected), `missing "${expected}"`);
    }
  });

  void it('spaces on a 4px grid', async () => {
    assert.match(await build(['p-4']), /padding: calc\(0\.25rem \* 4\)/);
  });

  void it("drops Tailwind's default palette, radii and text sizes", async () => {
    for (const candidate of ['bg-gray-100', 'text-blue-600', 'bg-white', 'rounded-2xl', 'text-sm']) {
      const css = await build([candidate]);
      assert.ok(!css.includes(`.${candidate}`), `${candidate} should not exist`);
    }
  });
});
