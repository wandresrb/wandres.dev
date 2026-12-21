@Test(.disabled("Inestable por carrera en la carga: ticket APP-482"))
func sincronizaAlVolverDeSegundoPlano() async { }

@Test func exportaElInformeMensual() async throws {
    try await withKnownIssue("Falla en agentes lentos: ticket APP-517") {
        try await sut.exportar()
    }
}
