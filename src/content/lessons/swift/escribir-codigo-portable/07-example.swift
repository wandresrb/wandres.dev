.target(
    name: "Nucleo",
    dependencies: [
        .product(name: "Crypto", package: "swift-crypto",
                 condition: .when(platforms: [.linux, .windows, .wasi])),
    ],
    swiftSettings: [
        .define("SIN_HILOS", .when(platforms: [.wasi])),
        .enableUpcomingFeature("StrictConcurrency"),
    ]
)
