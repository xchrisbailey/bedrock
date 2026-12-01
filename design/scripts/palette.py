"""Regenerates Bedrock's extended hues in design/tokens/palette.json.

The 10 source ramps (paper ... crimson) are sampled from the source palette and
are never regenerated. The extended hues below are generated in OKLCH on the
same lightness curve as the source ramps, with a chroma envelope fitted to
indigo, crimson and coral, so a teal-600 sits at the same visual weight as
indigo-600.

To add or tune a hue, edit EXTENDED, then run `npm run palette && npm run build`.
Open hue gap: about 160 (green-cyan).
"""

import json
import pathlib
import sys

sys.path.insert(0, str(pathlib.Path(__file__).parent))
from oklch import hex_to_oklch, oklch_to_hex  # noqa: E402

PALETTE = pathlib.Path(__file__).parent.parent / "tokens" / "palette.json"

STEPS = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900]
LIGHTNESS = [0.97, 0.94, 0.88, 0.80, 0.71, 0.62, 0.53, 0.44, 0.35, 0.26]
ENVELOPE = [0.07, 0.17, 0.35, 0.60, 0.82, 0.97, 1.0, 0.86, 0.73, 0.60]

SOURCE = ["paper", "stone", "slate", "graphite", "indigo", "sky", "coral", "amber", "sage", "crimson"]

# name: (hue in degrees, peak chroma, base step, note)
EXTENDED = {
    "rose": (5, 0.150, 500, "Pink-red between crimson and plum."),
    "plum": (335, 0.130, 600, "Muted magenta."),
    "violet": (300, 0.170, 600, "Purple between indigo and plum."),
    "teal": (195, 0.095, 600, "Blue-green between sage and sky."),
    "moss": (118, 0.085, 600, "Olive green, warmer than sage."),
    "clay": (50, 0.085, 600, "Earthy brown between coral and amber."),
    "gold": (90, 0.165, 400, "Yellow gold, cooler than amber. Rewards: records, milestones."),
}


def describe(name, step, hex_value, base, note):
    lightness, chroma, hue = hex_to_oklch(hex_value)
    label = f"{name.capitalize()} {step}"
    if step == base:
        label += " — base swatch (extended hue)"
    text = f"{label}. oklch({lightness:.2f} {chroma:.3f} {hue:.0f})."
    return f"{text} {note}" if step == base else text


def main():
    tokens = json.loads(PALETTE.read_text())
    palette = tokens["palette"]
    ramps = {key: value for key, value in palette.items() if key.startswith("$")}
    for name in SOURCE:
        ramps[name] = palette[name]
    for name, (hue, chroma, base, note) in EXTENDED.items():
        ramp = {}
        for step, lightness, envelope in zip(STEPS, LIGHTNESS, ENVELOPE):
            hex_value = oklch_to_hex(lightness, chroma * envelope, hue)
            ramp[str(step)] = {"$value": hex_value, "$description": describe(name, step, hex_value, base, note)}
        ramps[name] = ramp
        print(name.ljust(8), " ".join(swatch["$value"] for swatch in ramp.values()))
    tokens["palette"] = ramps
    PALETTE.write_text(json.dumps(tokens, indent=2, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
