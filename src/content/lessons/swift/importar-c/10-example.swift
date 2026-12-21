.systemLibrary(
    name: "CZstd",
    path: "Fuentes/CZstd",
    pkgConfig: "libzstd",
    providers: [.brew(["zstd"]), .apt(["libzstd-dev"])]
)
