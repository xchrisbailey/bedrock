/** Checks that design.ratstack.css sets every Rat Stack variable from a real Bedrock token. */
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

import { ratStackVariableNames } from '../build/formats/ratstack.ts';

const web = new URL('../../dist/web/', import.meta.url).pathname;

void describe('design.ratstack.css', () => {
  void it('sets every Rat Stack variable to a variable that design.css declares', async () => {
    const [ratstack, design] = await Promise.all([
      readFile(`${web}design.ratstack.css`, 'utf8'),
      readFile(`${web}design.css`, 'utf8'),
    ]);
    for (const name of ratStackVariableNames) {
      const match = new RegExp(`--${name}: var\\((--bedrock-[a-z0-9-]+)\\);`).exec(ratstack);
      assert.ok(match?.[1], `--${name} is not set from a Bedrock variable`);
      assert.ok(design.includes(`${match[1]}:`), `${match[1]} (for --${name}) is not declared in design.css`);
    }
  });

  void it('contains no raw colour values', async () => {
    const ratstack = await readFile(`${web}design.ratstack.css`, 'utf8');
    assert.doesNotMatch(ratstack, /#[0-9a-f]{3,8}\b|rgb\(|hsl\(|oklch\(/i);
  });
});
