import { camel, header, pascal } from '../model.ts';
import type { ColorValue, Model } from '../model.ts';

const kdoc = (text: string, indent = '    '): string =>
  text ? `${indent}/** ${text.replaceAll('*/', '* /')} */\n` : '';

const argb = (hex: string): string => `Color(0xFF${hex.slice(1).toUpperCase()})`;

const colorRef = (v: ColorValue): string => {
  const base = v.ref ? `BedrockPalette.${pascal(v.ref.ramp)}${v.ref.step}` : argb(v.hex);
  return v.alpha === undefined ? base : `${base}.copy(alpha = ${v.alpha}f)`;
};

const sp = (value: number): string => (value < 0 ? `(${value}).sp` : `${value}.sp`);

/**
 * BedrockTokens.kt: Jetpack Compose tokens for native Android.
 *
 * Copy the file into an Android module (or point a source set at dist/android).
 * Pick the colours with `if (isSystemInDarkTheme()) BedrockDarkColors else BedrockLightColors`.
 */
export const compose = (model: Model): string => {
  const scheme = (name: 'light' | 'dark'): string =>
    `val Bedrock${pascal(name)}Colors = BedrockColors(\n${model.colors
      .map((c) => `    ${camel(c.name)} = ${colorRef(c.value[name])},`)
      .join('\n')}\n)`;

  return `// ${header('Bedrock design tokens.')}
package design.bedrock

import androidx.compose.runtime.Immutable
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

/** Raw colour ramps, for charts, tags, avatars and illustration only. */
object BedrockPalette {
${model.palette
  .map((ramp) => ramp.swatches.map((s) => `    val ${pascal(ramp.name)}${s.step} = ${argb(s.hex)}`).join('\n'))
  .join('\n\n')}
}

/** Semantic colours for one colour scheme. */
@Immutable
data class BedrockColors(
${model.colors.map((c) => `${kdoc(c.description)}    val ${camel(c.name)}: Color,`).join('\n')}
)

${scheme('light')}

${scheme('dark')}

/** Spacing on a 4dp grid. */
object BedrockSpace {
${model.space.map((s) => `${kdoc(s.description)}    val S${s.key} = ${s.px}.dp`).join('\n')}
}

/** Corner radii. */
object BedrockRadius {
${model.radius.map((r) => `${kdoc(r.description)}    val ${pascal(r.key)} = ${r.px}.dp`).join('\n')}
}

/** Type styles. Set fontFamily from the project's font set with \`.copy(fontFamily = …)\`. */
object BedrockType {
${model.type
  .map(
    (t) =>
      `${kdoc(t.description)}    val ${pascal(t.name)} = TextStyle(fontSize = ${sp(t.size)}, lineHeight = ${sp(t.lineHeight)}, fontWeight = FontWeight.W${t.weight}, letterSpacing = ${sp(t.tracking)})`,
  )
  .join('\n')}
}
`;
};
