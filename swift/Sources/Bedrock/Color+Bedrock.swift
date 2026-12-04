import SwiftUI

#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

extension Color {
    /// A colour from a 24-bit sRGB value such as `0xF2F1EC`.
    ///
    /// Internal on purpose: app code uses `Colors` and `Palette`, never raw values.
    init(bedrockHex hex: UInt32, opacity: Double = 1) {
        self.init(
            .sRGB,
            red: Double((hex >> 16) & 0xFF) / 255,
            green: Double((hex >> 8) & 0xFF) / 255,
            blue: Double(hex & 0xFF) / 255,
            opacity: opacity
        )
    }

    /// A colour that resolves to `light` or `dark` from the current appearance.
    ///
    /// Apple Watch has no light appearance, so it always takes `watchOS`, or `dark` without one.
    init(light: Color, dark: Color, watchOS: Color? = nil) {
        #if os(watchOS)
        self = watchOS ?? dark
        #elseif canImport(UIKit)
        self.init(uiColor: UIColor { traits in
            traits.userInterfaceStyle == .dark ? UIColor(dark) : UIColor(light)
        })
        #elseif canImport(AppKit)
        self.init(nsColor: NSColor(name: nil) { appearance in
            appearance.bestMatch(from: [.darkAqua, .aqua]) == .darkAqua ? NSColor(dark) : NSColor(light)
        })
        #else
        self = light
        #endif
    }

    /// A colour that resolves `light` or `dark` from the current appearance.
    ///
    /// Use this when pairing `Palette.*` ramps for tags, avatars, charts or illustration
    /// across light and dark mode (per B1). Standard UI should use `Colors.*` instead.
    /// Apple Watch has no light appearance, so it takes `watchOS`, or `dark` without one.
    public static func bedrockAdaptive(light: Color, dark: Color, watchOS: Color? = nil) -> Color {
        Color(light: light, dark: dark, watchOS: watchOS)
    }
}
