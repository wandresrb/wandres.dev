final class RepositorioFalso: RepositorioTareas, @unchecked Sendable {
    var resultado: Result<[Tarea], Error> = .success([])
    private(set) var guardadas: [Tarea] = []          // parte de espía
    private(set) var vecesCargado = 0
    func cargar() async throws -> [Tarea] { vecesCargado += 1; return try resultado.get() }
    func guardar(_ tarea: Tarea) async throws { guardadas.append(tarea) }
}

@Test @MainActor func elFalloDeCargaDejaEstadoDeFallo() async {
    let repo = RepositorioFalso()
    repo.resultado = .failure(ErrorRed.sinConexion)
    let sut = ListaTareasModel(repositorio: repo)

    await sut.cargar()

    #expect(sut.tareas.isEmpty)                       // no hay datos parciales
    #expect(sut.estado == .fallo(String(describing: ErrorRed.sinConexion)))
}
