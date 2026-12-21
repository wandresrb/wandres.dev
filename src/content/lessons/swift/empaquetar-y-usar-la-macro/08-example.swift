// En el Package.swift del consumidor
dependencies: [
    .package(url: "https://github.com/tuusuario/MisMacros.git", from: "1.0.0")
],
targets: [
    .target(name: "App", dependencies: [
        .product(name: "MisMacros", package: "MisMacros")
    ])
]
