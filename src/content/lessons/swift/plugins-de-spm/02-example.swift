.plugin(
    name: "GeneraModelos",
    capability: .buildTool(),
    dependencies: [.target(name: "generador")]
),
.target(name: "Nucleo", plugins: [.plugin(name: "GeneraModelos")])
