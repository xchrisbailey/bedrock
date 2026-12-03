import type { Dictionary, TransformedToken } from 'style-dictionary/types';

import { buildModel, colorSchemes, hexString, isObject, toJson } from '../model.ts';
import type { ColorScheme, Json, JsonObject, SemanticColor } from '../model.ts';

const set = (tree: JsonObject, path: Array<string>, value: Json): void => {
  const [key, ...rest] = path;
  if (key === undefined) {
    return;
  }
  if (rest.length === 0) {
    tree[key] = value;
    return;
  }
  const child = tree[key];
  const node: JsonObject = isObject(child) ? child : {};
  tree[key] = node;
  set(node, rest, value);
};

const entry = (token: TransformedToken, value: Json): JsonObject => {
  const result: JsonObject = { $type: toJson(token.$type ?? null), $value: value };
  if (token.$description) {
    result.$description = toJson(token.$description);
  }
  if (token.$extensions) {
    result.$extensions = toJson(token.$extensions);
  }
  return result;
};

/**
 * An alias can't carry opacity, so a translucent colour is exported as its
 * resolved `#rrggbbaa`, with the alias it came from kept beside the alpha.
 */
const translucent = (token: TransformedToken, color: SemanticColor, scheme: ColorScheme, alias: Json): JsonObject => {
  const result = entry(token, hexString(color.value[scheme]));
  result.$extensions = { bedrock: { alias, alpha: color.value[scheme].alpha ?? 1 } };
  return result;
};

/**
 * tokens.dtcg.json: every token in the W3C Design Tokens format, with references
 * kept as aliases, for Figma Tokens Studio or another Style Dictionary setup.
 *
 * Bedrock's source stores light and dark side by side in one `$value`, which
 * isn't standard DTCG, so semantic colours are split into `color.light.*` and
 * `color.dark.*` here.
 */
export const dtcg = (dictionary: Dictionary): string => {
  const tree: JsonObject = {};
  const colors = new Map(buildModel(dictionary).colors.map((color) => [color.name, color]));
  for (const token of dictionary.allTokens) {
    const original = toJson(token.original.$value);
    const [group, ...rest] = token.path;
    if (group === 'color' && isObject(original)) {
      const color = colors.get(rest.join('-'));
      for (const scheme of colorSchemes) {
        const alias = original[scheme] ?? null;
        set(
          tree,
          ['color', scheme, ...rest],
          color?.value[scheme].alpha === undefined ? entry(token, alias) : translucent(token, color, scheme, alias),
        );
      }
    } else {
      set(tree, token.path, entry(token, original));
    }
  }
  return `${JSON.stringify(tree, null, 2)}\n`;
};
