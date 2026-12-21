import Testing

@Test func migracionDesdeV1ConservaLosDatos() throws {
    let origen = Bundle.module.url(forResource: "corpus-v1", withExtension: "store")!
    let trabajo = URL.temporaryDirectory.appending(path: "prueba-\(UUID()).store")
    try FileManager.default.copyItem(at: origen, to: trabajo)

    let contenedor = try ModelContainer(
        for: EsquemaV2.Nota.self,
        migrationPlan: PlanDeMigracion.self,
        configurations: ModelConfiguration(url: trabajo)
    )
    let contexto = ModelContext(contenedor)
    let notas = try contexto.fetch(FetchDescriptor<EsquemaV2.Nota>())

    #expect(notas.count == 250)
    #expect(notas.allSatisfy { !$0.etiquetas.isEmpty })
    #expect(notas.allSatisfy { !$0.titulo.isEmpty })
}
