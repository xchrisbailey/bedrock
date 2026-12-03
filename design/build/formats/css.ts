import { cssStack, header, hexString, rem } from '../model.ts';
import type { ColorScheme, ColorValue, Model } from '../model.ts';

const block = (selector: string, lines: Array<string>): string =>
  `${selector} {\n${lines.map((line) => `  ${line}`).join('\n')}\n}`;

const color = (value: ColorValue): string => {
  const { ref, alpha } = value;
  if (!ref) {
    return hexString(value);
  }
  const swatch = `var(--bedrock-${ref.ramp}-${ref.step})`;
  // color-mix keeps a translucent colour tied to its ramp variable.
  return alpha === undefined
    ? swatch
    : `color-mix(in srgb, ${swatch} ${Number((alpha * 100).toFixed(4))}%, transparent)`;
};

const semantic = (model: Model, scheme: ColorScheme): Array<string> => [
  `color-scheme: ${scheme};`,
  ...model.colors.map(({ name, value }) => `--bedrock-${name}: ${color(value[scheme])};`),
];

/**
 * design.css: every token as a `--bedrock-*` custom property.
 *
 * Light is the default. Dark applies with `data-color-scheme="dark"` on any
 * element (ui-sdk's colour-scheme preference sets it on <html>), with
 * `data-theme` accepted as an alias, or from the OS setting when no scheme is
 * forced. `data-font` on any element swaps the font set.
 */
export const css = (model: Model): string => {
  const root = [
    ...model.palette.flatMap((ramp) => ramp.swatches.map((s) => `--bedrock-${ramp.name}-${s.step}: ${s.hex};`)),
    ...model.space.map((s) => `--bedrock-space-${s.key}: ${rem(s.px)};`),
    ...model.radius.map((r) => `--bedrock-radius-${r.key}: ${r.px}px;`),
    ...model.fonts.map((f) => `--bedrock-font-${f.role}: ${cssStack(f.stack)};`),
    ...model.type.flatMap((t) => [
      `--bedrock-type-${t.name}-size: ${rem(t.size)};`,
      `--bedrock-type-${t.name}-line-height: ${rem(t.lineHeight)};`,
      `--bedrock-type-${t.name}-weight: ${t.weight};`,
      `--bedrock-type-${t.name}-tracking: ${t.tracking}px;`,
    ]),
  ];

  const fontSets = model.fontSets.map((set) =>
    block(
      `[data-font="${set.id}"]`,
      set.roles.map((r) => `--bedrock-font-${r.role}: ${cssStack(r.stack)};`),
    ),
  );

  const typeClasses = model.type.map((t) =>
    block(`.bedrock-${t.name}`, [
      `font-family: var(--bedrock-font-${t.role});`,
      `font-size: var(--bedrock-type-${t.name}-size);`,
      `line-height: var(--bedrock-type-${t.name}-line-height);`,
      `font-weight: var(--bedrock-type-${t.name}-weight);`,
      `letter-spacing: var(--bedrock-type-${t.name}-tracking);`,
    ]),
  );

  return [
    `/* ${header('Bedrock design tokens.')} */`,
    block(':root', root),
    block(':root,\n[data-color-scheme="light"],\n[data-theme="light"]', semantic(model, 'light')),
    block('[data-color-scheme="dark"],\n[data-theme="dark"]', semantic(model, 'dark')),
    `@media (prefers-color-scheme: dark) {\n${block(':root:not([data-color-scheme="light"]):not([data-theme="light"])', semantic(model, 'dark')).replaceAll(/^/gm, '  ')}\n}`,
    '/* Font sets: <html data-font="geist|katagami">. */',
    ...fontSets,
    '/* Type styles for plain CSS. Tailwind projects use text-display, text-body… instead. */',
    ...typeClasses,
    '',
  ].join('\n\n');
};
