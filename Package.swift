// swift-tools-version: 6.0
// Bedrock's design tokens for SwiftUI. The token values in
// swift/Sources/Bedrock/Generated are written by `npm run build`.
import PackageDescription

let package = Package(
    name: "Bedrock",
    platforms: [.iOS(.v17), .macOS(.v14)],
    products: [
        .library(name: "Bedrock", targets: ["Bedrock"]),
    ],
    targets: [
        .target(name: "Bedrock", path: "swift/Sources/Bedrock"),
    ]
)
