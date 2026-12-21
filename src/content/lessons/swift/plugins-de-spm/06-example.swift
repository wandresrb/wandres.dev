import PackagePlugin

@main
struct GeneraModelos: BuildToolPlugin {
    func createBuildCommands(context: PluginContext, target: Target) async throws -> [Command] {
        let esquemas = (target as? SourceModuleTarget)?
            .sourceFiles(withSuffix: "esquema")
            .map(\.url) ?? []

        return esquemas.map { entrada in
            let salida = context.pluginWorkDirectoryURL
                .appending(path: entrada.deletingPathExtension().lastPathComponent + ".swift")
            return .buildCommand(
                displayName: "Generando modelo desde \(entrada.lastPathComponent)",
                executable: try! context.tool(named: "generador").url,
                arguments: [entrada.path(), salida.path()],
                inputFiles: [entrada],
                outputFiles: [salida]
            )
        }
    }
}
