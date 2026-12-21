.prebuildCommand(
    displayName: "Descarga y traduce el esquema remoto",
    executable: try context.tool(named: "sincroniza").url,
    arguments: [],
    outputFilesDirectory: context.pluginWorkDirectoryURL.appending(path: "Generado")
)
