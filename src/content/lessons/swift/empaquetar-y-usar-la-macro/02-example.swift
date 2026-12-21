// swift-tools-version: 6.0
import PackageDescription
import CompilerPluginSupport

let package = Package(
    name: "MisMacros",
    platforms: [.macOS(.v13), .iOS(.v16)],
    products: [
        .library(name: "MisMacros", targets: ["MisMacros"])
    ],
    dependencies: [
        .package(url: "https://github.com/swiftlang/swift-syntax.git",
                 from: "600.0.0")
    ],
    targets: [
        .macro(
            name: "MisMacrosMacros",
            dependencies: [
                .product(name: "SwiftSyntaxMacros", package: "swift-syntax"),
                .product(name: "SwiftCompilerPlugin", package: "swift-syntax")
            ]
        ),
        .target(name: "MisMacros", dependencies: ["MisMacrosMacros"]),
        .testTarget(
            name: "MisMacrosTests",
            dependencies: [
                "MisMacrosMacros",
                .product(name: "SwiftSyntaxMacrosTestSupport", package: "swift-syntax")
            ]
        )
    ]
)
