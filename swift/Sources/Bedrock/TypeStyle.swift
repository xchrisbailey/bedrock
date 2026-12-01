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
