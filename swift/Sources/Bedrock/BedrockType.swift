import SwiftUI

#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

public extension View {
    /// Applies a Bedrock type style: family from the current font set, size, weight,
    /// tracking and line height, all scaled with Dynamic Type. With Bold Text on, the
    /// weight is one step heavier.
    func bedrockType(_ style: TypeStyle) -> some View {
        modifier(BedrockTypeModifier(style: style))
    }
}

public extension Font {
    /// A type style as a plain `Font`, for places a view modifier can't reach: a run of an
    /// `AttributedString`, or a chart's `AxisValueLabel`. Prefer `.bedrockType(_:)` on views,
    /// which also sets tracking and line height.
    ///
    /// The font scales with Dynamic Type. Pass the environment's font set, and `bold: true`
    /// when `legibilityWeight` is `.bold`.
    static func bedrock(_ style: TypeStyle, fontSet: FontSet = .system, bold: Bool = false) -> Font {
        let weight = bold ? style.weight.bolder : style.weight
        if let family = fontSet.family(for: style.role) {
            return .custom(family, size: style.size, relativeTo: style.textStyle).weight(weight)
        }
        // A system font can only follow Dynamic Type through its text style, so a role
        // without a family takes the system's size for that style rather than the token's.
        let design: Font.Design = switch style.role {
        case .sans: .default
        case .mono: .monospaced
        case .serif: .serif
        }
        return .system(style.textStyle, design: design, weight: weight)
    }
}

struct BedrockTypeModifier: ViewModifier {
    let style: TypeStyle

    @Environment(\.bedrockFontSet) private var fontSet
    @Environment(\.legibilityWeight) private var legibilityWeight
    @ScaledMetric private var size: CGFloat
    @ScaledMetric private var lineHeight: CGFloat

    init(style: TypeStyle) {
        self.style = style
        _size = ScaledMetric(wrappedValue: style.size, relativeTo: style.textStyle)
        _lineHeight = ScaledMetric(wrappedValue: style.lineHeight, relativeTo: style.textStyle)
    }

    @ViewBuilder
    func body(content: Content) -> some View {
        let family = fontSet.family(for: style.role)
        #if os(watchOS)
        // The token sizes are tuned for phones and Macs. On the watch, a role without a family
        // takes the system's own size for the style's text style, so words match watchOS.
        if family == nil {
            content.font(systemTextStyleFont).tracking(style.tracking)
        } else {
            styled(content, family: family)
        }
        #else
        styled(content, family: family)
        #endif
    }

    private func styled(_ content: Content, family: String?) -> some View {
        content
            .font(font(family: family))
            .tracking(style.tracking)
            // SwiftUI has no line-height modifier; add the gap between the font's
            // natural line height and the token's.
            .lineSpacing(max(0, lineHeight - naturalLineHeight(family: family)))
    }

    private var systemTextStyleFont: Font {
        let design: Font.Design = switch style.role {
        case .sans: .default
        case .mono: .monospaced
        case .serif: .serif
        }
        return .system(style.textStyle, design: design, weight: weight)
    }

    // A custom family doesn't follow Bold Text on its own, so the step up is made here.
    private var weight: Font.Weight {
        legibilityWeight == .bold ? style.weight.bolder : style.weight
    }

    private func font(family: String?) -> Font {
        if let family {
            // Already scaled by @ScaledMetric, so the size stays fixed here.
            return .custom(family, fixedSize: size).weight(weight)
        }
        switch style.role {
        case .sans: return .system(size: size, weight: weight)
        case .mono: return .system(size: size, weight: weight, design: .monospaced)
        case .serif: return .system(size: size, weight: weight, design: .serif)
        }
    }

    private func naturalLineHeight(family: String?) -> CGFloat {
        #if canImport(UIKit)
        let font = family.flatMap { UIFont(name: $0, size: size) } ?? .systemFont(ofSize: size)
        return font.lineHeight
        #elseif canImport(AppKit)
        let font = family.flatMap { NSFont(name: $0, size: size) } ?? .systemFont(ofSize: size)
        return font.ascender - font.descender + font.leading
        #else
        return size * 1.2
        #endif
    }
}

extension Font.Weight {
    /// One step heavier, for the Bold Text accessibility setting.
    var bolder: Font.Weight {
        switch self {
        case .ultraLight: .thin
        case .thin: .light
        case .light: .regular
        case .regular: .semibold
        case .medium: .bold
        case .semibold: .bold
        case .bold: .heavy
        default: .black
        }
    }
}
