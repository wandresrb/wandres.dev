// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Modulos",
    platforms: [.iOS(.v18)],
    products: [
        .library(name: "FeaturePerfil", targets: ["FeaturePerfil"]),
        .library(name: "DisenoUI", targets: ["DisenoUI"]),
    ],
    targets: [
        .target(name: "Dominio"),
        .target(name: "DisenoUI"),
        .target(
            name: "FeaturePerfil",
            dependencies: ["Dominio", "DisenoUI"]
        ),
        .testTarget(
            name: "FeaturePerfilTests",
            dependencies: ["FeaturePerfil"]
        ),
    ]
)
