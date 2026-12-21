let entradas  = ["2024-01-31", "2024-02-29", "2024-12-31"]
let esperadas = [31, 60, 366]

@Test(arguments: zip(entradas, esperadas))
func diaDelAno(_ texto: String, _ esperado: Int) throws {
    let fecha = try #require(Fecha(iso: texto))
    #expect(fecha.diaDelAno == esperado)
}
