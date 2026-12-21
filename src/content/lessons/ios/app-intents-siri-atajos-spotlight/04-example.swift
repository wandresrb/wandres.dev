struct ArchivarNota: AppIntent {
    static let title: LocalizedStringResource = "Archivar nota"
    static let description = IntentDescription("Mueve una nota al archivo.")
    static let isDiscoverable = true

    @Parameter(title: "Nota")
    var nota: Nota

    @Parameter(title: "Avisar al terminar", default: false)
    var avisar: Bool

    static var parameterSummary: some ParameterSummary {
        Summary("Archivar \(\.$nota)") {
            \.$avisar
        }
    }

    func perform() async throws -> some IntentResult & ProvidesDialog {
        try await Almacen.compartido.archivar(nota.id)
        return .result(dialog: "He archivado \(nota.titulo)")
    }
}
