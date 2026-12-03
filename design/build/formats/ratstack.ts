import { header } from '../model.ts';
import type { Model } from '../model.ts';

type Target = { color: string } | { space: string };

/**
 * Rat Stack's own CSS variables (declared in its `apps/site/src/rat.css`) → the
 * Bedrock token that replaces each one. Rat Stack's Tailwind theme and pages
 * read these names, so pointing them at Bedrock restyles the template without
 * touching its components. Rat Stack's `--accent` is its brand colour, so it
 * maps to Bedrock's `primary`, not Bedrock's `accent`.
 */
const ratStackVariables = {
  page: { color: 'bg' },
  ink: { color: 'text' },
  link: { color: 'primary-text' },
  'link-visited': { color: 'primary-text' },
  accent: { color: 'primary' },
  'accent-text': { color: 'primary-text' },
  'on-accent': { color: 'on-primary' },
  // Rat Stack's code blocks sit on --surface and --code-highlight; bg-subtle and bg-muted
  // fail AA against its code colours, bg-surface and primary-subtle pass in both schemes.
  surface: { color: 'bg-surface' },
  rule: { color: 'border' },
  'rule-strong': { color: 'border-strong' },
  'text-muted': { color: 'text-muted' },
  'text-quiet': { color: 'text-muted' },
  pressed: { color: 'primary-hover' },
  'on-pressed': { color: 'on-primary' },
  'code-ink': { color: 'text' },
  'code-keyword': { color: 'primary-text' },
  'code-literal': { color: 'text-muted' },
  'code-muted': { color: 'text-muted' },
  'code-highlight': { color: 'primary-subtle' },
  'chart-marker': { color: 'border-strong' },
  // Rat Stack's 6px tight step is off Bedrock's 4px grid; it rounds up to 8px.
  'space-tight': { space: '2' },
  'space-small': { space: '3' },
  'space-section': { space: '8' },
} satisfies Record<string, Target>;

export const ratStackVariableNames = Object.keys(ratStackVariables);

/**
 * design.ratstack.css: sets Rat Stack's CSS variables from Bedrock's tokens.
 *
 * Every value is a `var(--bedrock-*)` reference, so light/dark and font sets
 * follow design.css. The build fails if a mapping points at a token that no
 * longer exists, so renaming a Bedrock token can't silently unstyle Rat Stack.
 */
export const ratstack = (model: Model): string => {
  const colors = new Set(model.colors.map((c) => c.name));
  const space = new Set(model.space.map((s) => s.key));

  const lines = Object.entries(ratStackVariables).map(([name, target]: [string, Target]) => {
    if ('color' in target) {
      if (!colors.has(target.color)) {
        throw new Error(`design.ratstack.css: --${name} maps to unknown colour "${target.color}"`);
      }
      return `--${name}: var(--bedrock-${target.color});`;
    }
    if (!space.has(target.space)) {
      throw new Error(`design.ratstack.css: --${name} maps to unknown space step "${target.space}"`);
    }
    return `--${name}: var(--bedrock-space-${target.space});`;
  });

  return [
    `/* ${header("Rat Stack's CSS variables, set from Bedrock.")}`,
    ' *',
    " * Import after design.css, and delete the hex values from Rat Stack's rat.css:",
    ' * @import "bedrock/design.css";',
    ' * @import "bedrock/design.ratstack.css";',
    ' */',
    ':root {',
    ...lines.map((line) => `  ${line}`),
    '}',
    '',
    'html {',
    '  background-color: var(--page);',
    '  color: var(--ink);',
    '}',
    '',
  ].join('\n');
};
