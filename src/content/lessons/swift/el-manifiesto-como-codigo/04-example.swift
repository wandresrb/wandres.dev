dependencies: [
    .package(url: "https://github.com/apple/swift-collections.git", from: "1.1.0"),
    .package(path: "../Cimientos")
],
targets: [
    .target(
        name: "Nucleo",
        dependencies: [
            .product(name: "Collections", package: "swift-collections"),
            .target(name: "Auxiliar"),
            .product(name: "Red", package: "Cimientos", condition: .when(platforms: [.linux]))
        ]
    )
]
