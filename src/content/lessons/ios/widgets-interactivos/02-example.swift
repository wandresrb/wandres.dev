struct MarcarTarea: AppIntent {
    static let title: LocalizedStringResource = "Marcar tarea"

    @Parameter(title: "Identificador")
    var tareaID: String

    init() {}
    init(tareaID: String) { self.tareaID = tareaID }

    func perform() async throws -> some IntentResult {
        try Almacen.compartido.alternarCompletada(tareaID)
        return .result()
    }
}
