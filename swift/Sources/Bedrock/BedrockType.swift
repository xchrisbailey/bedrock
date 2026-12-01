import SwiftUI

#if canImport(UIKit)
import UIKit
#elseif canImport(AppKit)
import AppKit
#endif

public extension View {
    /// Applies a Bedrock type style: family from the current font set, size, weight,
    /// tracking and line height, all scaled with Dynamic Type.
    func bedrockType(_ style: TypeStyle) -> some View {
        modifier(BedrockTypeModifier(style: style))
    }
}

struct BedrockTypeModifier: ViewModifier {
    let style: TypeStyle

    @Environment(\.bedrockFontSet) private var fontSet
    @ScaledMetric private var size: CGFloat
    @ScaledMetric private var lineHeight: CGFloat

    init(style: TypeStyle) {
        self.style = style
        _size = ScaledMetric(wrappedValue: style.size, relativeTo: style.textStyle)
        _lineHeight = ScaledMetric(wrappedValue: style.lineHeight, relativeTo: style.textStyle)
    }

    func body(content: Content) -> some View {
        let family = fontSet.family(for: style.role)
        content
            .font(font(family: family))
            .tracking(style.tracking)
            // SwiftUI has no line-height modifier; add the gap between the font's
            // natural line height and the token's.
            .lineSpacing(max(0, lineHeight - naturalLineHeight(family: family)))
    }

    private func font(family: String?) -> Font {
        if let family {
            // Already scaled by @ScaledMetric, so the size stays fixed here.
            return .custom(family, fixedSize: size).weight(style.weight)
        }
        switch style.role {
        case .sans: return .system(size: size, weight: style.weight)
        case .mono: return .system(size: size, weight: style.weight, design: .monospaced)
        case .serif: return .system(size: size, weight: style.weight, design: .serif)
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
