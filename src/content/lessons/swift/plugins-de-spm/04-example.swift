.plugin(
    name: "Formatea",
    capability: .command(
        intent: .sourceCodeFormatting(),
        permissions: [.writeToPackageDirectory(reason: "reescribe las fuentes ya formateadas")]
    )
)
