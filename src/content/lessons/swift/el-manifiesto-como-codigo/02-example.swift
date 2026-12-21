// swift-tools-version: 6.0
import PackageDescription

let package = Package(
    name: "Tejido",
    platforms: [.macOS(.v14), .iOS(.v17)],
    products: [
        .library(name: "Tejido", targets: ["Tejido"]),
        .executable(name: "tejido-cli", targets: ["TejidoCLI"])
    ],
    targets: [
        .target(name: "Nucleo"),
        .target(name: "Tejido", dependencies: ["Nucleo"]),
        .executableTarget(name: "TejidoCLI", dependencies: ["Tejido"]),
        .testTarget(name: "TejidoTests", dependencies: ["Tejido"])
    ]
)
