extension Target.Dependency {
  static var tca: Self {
    .product(name: "ComposableArchitecture", package: "swift-composable-architecture")
  }
  static var dependencias: Self {
    .product(name: "Dependencies", package: "swift-dependencies")
  }
}
