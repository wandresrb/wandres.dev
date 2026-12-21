extension SwiftSetting {
  static let estricto: [SwiftSetting] = [
    .swiftLanguageMode(.v6),
    .enableUpcomingFeature("ExistentialAny"),
  ]
}

.target(name: "PerfilFeature", dependencies: ["APIClient", .tca], swiftSettings: .estricto)
