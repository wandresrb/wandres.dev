@Test(arguments: ["borradores-v1", "borradores-v2", "borradores-v3"])
func todoFormatoHistoricoSigueLeyendose(recurso: String) throws {
  let url = Bundle.module.url(forResource: recurso, withExtension: "json")!
  let valor = try FormatoBorradores.decodificar(try Data(contentsOf: url))
  #expect(valor == esperadoTrasMigrar)
}
