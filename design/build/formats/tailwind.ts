import { header } from '../model.ts';
import type { Model } from '../model.ts';

/**
 * design.tailwind.css: a Tailwind v4 theme that maps utilities onto design.css.
 *
 * It clears Tailwind's default colours, radii, fonts and text sizes, so only
 * Bedrock values exist (`bg-gray-100` won't compile). `inline` makes utilities
 * read the `--bedrock-*` variables directly, so light/dark and font sets switch
 * per element without Tailwind's `dark:` variant.
 */
export const tailwind = (model: Model): string => {
  const lines = [
    '--color-*: initial;',
    ...model.colors.map((c) => `--color-${c.name}: var(--bedrock-${c.name});`),
    ...model.palette.flatMap((ramp) =>
      ramp.swatches.map((s) => `--color-${ramp.name}-${s.step}: var(--bedrock-${ramp.name}-${s.step});`),
    ),
    '',
    '/* 4px grid: p-1 = 4px … p-16 = 64px. */',
    '--spacing: 0.25rem;',
    '',
    '--radius-*: initial;',
    ...model.radius.map((r) => `--radius-${r.key}: var(--bedrock-radius-${r.key});`),
    '',
    '--font-*: initial;',
    ...model.fonts.map((f) => `--font-${f.role}: var(--bedrock-font-${f.role});`),
    '--default-font-family: var(--bedrock-font-sans);',
    '--default-mono-font-family: var(--bedrock-font-mono);',
    '',
    '--text-*: initial;',
    ...model.type.flatMap((t) => [
      `--text-${t.name}: var(--bedrock-type-${t.name}-size);`,
      `--text-${t.name}--line-height: var(--bedrock-type-${t.name}-line-height);`,
      `--text-${t.name}--letter-spacing: var(--bedrock-type-${t.name}-tracking);`,
      `--text-${t.name}--font-weight: var(--bedrock-type-${t.name}-weight);`,
    ]),
  ];

  return [
    `/* ${header('Bedrock theme for Tailwind v4.')}`,
    ' *',
    ' * @import "tailwindcss";',
    ' * @import "bedrock/design.css";',
    ' * @import "bedrock/design.tailwind.css";',
    ' */',
    '@theme inline {',
    ...lines.map((line) => (line ? `  ${line}` : '')),
    '}',
    '',
  ].join('\n');
};
