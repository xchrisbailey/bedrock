import SwiftUI

/// A project's font set: Geist, Katagami, or the system font until one is chosen.
///
/// Register the font files in the app (`UIAppFonts` on iOS, `ATSApplicationFontsPath`
/// on macOS), then call `.bedrockFontSet(.geist)` once at the app root.
public struct FontSet: Hashable, Sendable {
    public let id: String
    public let sans: String?
    public let mono: String?
    public let serif: String?
    /// Additional families in the set, such as Geist Pixel or Katagami Text, by role name.
    public let extras: [String: String]

    init(id: String, sans: String? = nil, mono: String? = nil, serif: String? = nil, extras: [String: String] = [:]) {
        self.id = id
        self.sans = sans
        self.mono = mono
        self.serif = serif
        self.extras = extras
    }

    /// The platform font (SF Pro, SF Mono, New York). The default.
    public static let system = FontSet(id: "system")

    /// This set's mono family with the system font for everything else. Apple Watch uses it,
    /// so words stay in SF Compact while `.numeric` styles keep the set's figures.
    public var monoOnly: FontSet {
        FontSet(id: "\(id)-mono-only", mono: mono)
    }

    /// The family to use for a role, or `nil` for the system font.
    public func family(for role: FontRole) -> String? {
        switch role {
        case .sans: sans
        case .mono: mono
        case .serif: serif
        }
    }
}

private struct FontSetKey: EnvironmentKey {
    static let defaultValue: FontSet = .system
}

public extension EnvironmentValues {
    /// The font set `.bedrockType(_:)` draws from.
    var bedrockFontSet: FontSet {
        get { self[FontSetKey.self] }
        set { self[FontSetKey.self] = newValue }
    }
}

public extension View {
    /// Sets the font set for this view and its children. Call it once at the app root.
    func bedrockFontSet(_ fontSet: FontSet) -> some View {
        environment(\.bedrockFontSet, fontSet)
    }
}
