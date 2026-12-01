import SwiftUI

/// The font roles a type style can use. A `FontSet` maps each role to a family.
public enum FontRole: String, Hashable, Sendable {
    case sans
    case mono
    case serif
}

/// One step of Bedrock's type scale. Apply it with `.bedrockType(_:)`.
///
/// The styles themselves (`.display` … `.code`) are generated in `Generated/Tokens.swift`.
public struct TypeStyle: Hashable, Sendable {
    public let name: String
    public let role: FontRole
    /// Point size at the default Dynamic Type setting.
    public let size: CGFloat
    /// Line height at the default Dynamic Type setting.
    public let lineHeight: CGFloat
    public let weight: Font.Weight
    public let tracking: CGFloat
    /// The system text style this style scales with.
    public let textStyle: Font.TextStyle
}

public extension TypeStyle {
    /// The same style in the font set's mono family, for figures that must line up:
    /// timers, weights, counts, columns of numbers. Size, weight and Dynamic Type scaling
    /// are unchanged.
    ///
    ///     Text(clock).bedrockType(.display.numeric)
    var numeric: TypeStyle {
        TypeStyle(
            name: "\(name)-numeric", role: .mono, size: size, lineHeight: lineHeight,
            weight: weight, tracking: 0, textStyle: textStyle
        )
    }
}
