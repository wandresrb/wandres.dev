// swift-tools-version: 6.0
import PackageDescription

let package = Package(
  name: "MiAppKit",
  platforms: [.iOS(.v17), .macOS(.v14)],
  products: [
    .library(name: "AppFeature", targets: ["AppFeature"]),
    .library(name: "PerfilFeature", targets: ["PerfilFeature"]),
  ],
  dependencies: [
    .package(
      url: "https://github.com/pointfreeco/swift-composable-architecture",
      from: "1.15.0"
    ),
  ],
  targets: [
    .target(name: "Modelos"),
    .target(name: "APIClient", dependencies: ["Modelos", .tca]),
    .target(name: "APIClientLive", dependencies: ["APIClient"]),
    .target(name: "PerfilFeature", dependencies: ["APIClient", "Modelos", .tca]),
    .target(name: "AjustesFeature", dependencies: ["Modelos", .tca]),
    .target(
      name: "AppFeature",
      dependencies: ["PerfilFeature", "AjustesFeature", "APIClientLive", .tca]
    ),
    .testTarget(name: "PerfilFeatureTests", dependencies: ["PerfilFeature"]),
  ]
)
