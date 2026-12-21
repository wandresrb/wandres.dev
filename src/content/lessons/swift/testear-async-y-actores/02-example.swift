@Test func elClienteDescargaYDecodifica() async throws {
    let cliente = ClienteAPI(sesion: .simulada)
    let catalogo = try await cliente.catalogo()
    #expect(catalogo.articulos.count == 12)
    #expect(catalogo.version == "2024-11")
}
