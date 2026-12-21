// Package.swift, recortado
let package = Package(
  name: "MiApp",
  products: [
    .library(name: "PerfilFeature", targets: ["PerfilFeature"]),
    .library(name: "AjustesFeature", targets: ["AjustesFeature"]),
    .library(name: "AppFeature", targets: ["AppFeature"]),
  ],
  dependencies: [
    .package(url: "https://github.com/pointfreeco/swift-composable-architecture", from: "1.0.0"),
  ],
  targets: [
    .target(name: "PerfilFeature", dependencies: [.tca]),
    .target(name: "AjustesFeature", dependencies: [.tca]),
    .target(name: "AppFeature", dependencies: ["PerfilFeature", "AjustesFeature", .tca]),
    .testTarget(name: "PerfilFeatureTests", dependencies: ["PerfilFeature"]),
  ]
)
