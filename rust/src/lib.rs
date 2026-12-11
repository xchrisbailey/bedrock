//! Bedrock design system tokens for Rust and Rune applications.

mod generated;

pub use generated::{Colors, DARK, LIGHT, fonts, palette, radius, space, type_styles};

/// An sRGB colour with an 8-bit alpha channel.
#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash)]
pub struct Rgba {
    pub r: u8,
    pub g: u8,
    pub b: u8,
    pub a: u8,
}

impl Rgba {
    /// Creates an RGBA colour from 8-bit channels.
    pub const fn new(r: u8, g: u8, b: u8, a: u8) -> Self {
        Self { r, g, b, a }
    }

    /// Creates an opaque RGB colour.
    pub const fn rgb(r: u8, g: u8, b: u8) -> Self {
        Self { r, g, b, a: 255 }
    }

    /// Returns a copy of this colour with an 8-bit alpha value.
    pub const fn with_alpha_u8(self, a: u8) -> Self {
        Self { a, ..self }
    }

    /// Returns normalized `[r, g, b, a]` channels in `0.0..=1.0`.
    pub fn as_f32_rgba(self) -> [f32; 4] {
        [
            f32::from(self.r) / 255.0,
            f32::from(self.g) / 255.0,
            f32::from(self.b) / 255.0,
            f32::from(self.a) / 255.0,
        ]
    }

    /// Packs channels as `0xRRGGBBAA`.
    pub const fn to_u32_rgba(self) -> u32 {
        ((self.r as u32) << 24) | ((self.g as u32) << 16) | ((self.b as u32) << 8) | (self.a as u32)
    }

    /// Packs channels as `0xAARRGGBB`.
    pub const fn to_u32_argb(self) -> u32 {
        ((self.a as u32) << 24) | ((self.r as u32) << 16) | ((self.g as u32) << 8) | (self.b as u32)
    }
}

/// A typographic role's metrics in logical pixels.
#[derive(Debug, Clone, Copy, PartialEq)]
pub struct TypeStyle {
    pub role: &'static str,
    pub size: f32,
    pub line_height: f32,
    pub weight: u16,
    pub tracking: f32,
}

/// Family names for one Bedrock font set.
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub struct FontSet {
    pub id: &'static str,
    pub sans: &'static str,
    pub mono: &'static str,
    pub serif: &'static str,
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn resolves_light_and_dark_schemes() {
        assert_eq!(Colors::for_scheme(false), &LIGHT);
        assert_eq!(Colors::for_scheme(true), &DARK);
        assert_ne!(LIGHT.bg, DARK.bg);
    }

    #[test]
    fn preserves_translucent_scrim() {
        const {
            assert!(LIGHT.scrim.a < 255);
            assert!(DARK.scrim.a < 255);
        }
    }

    #[test]
    fn packs_rgba_and_f32() {
        let c = Rgba::new(0x12, 0x34, 0x56, 0xFF);
        assert_eq!(c.to_u32_rgba(), 0x1234_56FF);
        assert_eq!(c.to_u32_argb(), 0xFF12_3456);
        assert_eq!(c.as_f32_rgba()[3], 1.0);
    }
}
