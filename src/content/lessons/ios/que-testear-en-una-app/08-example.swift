// No prueba el decodificador de Apple: prueba TU modelo contra una carga real.
@Test func decodificaLaRespuestaDeCatalogoDeProduccion() throws {
    let datos = try Datos.recurso("catalogo-2026-05.json")

    let catalogo = try JSONDecoder.api.decode(Catalogo.self, from: datos)

    #expect(catalogo.articulos.count == 42)
    #expect(catalogo.articulos.first?.precio == Decimal(string: "19.99"))
    #expect(catalogo.actualizado == Date(timeIntervalSince1970: 1_780_000_000))
}
