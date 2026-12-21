@main
struct Formatea: CommandPlugin {
    func performCommand(context: PluginContext, arguments: [String]) async throws {
        var extractor = ArgumentExtractor(arguments)
        let objetivos = extractor.extractOption(named: "target")
        // puede tambien construir o probar mediante context.packageManager
    }
}
// se invoca con:  swift package format
