@Test("El formateador respeta la configuración regional", arguments: [
    ("es_ES", 1234.5, "1.234,50"),
    ("en_US", 1234.5, "1,234.50"),
    ("de_DE", 1234.5, "1.234,50"),
    ("fr_FR", 1234.5, "1 234,50"),
])
func formatoDeMoneda(_ region: String, _ importe: Double, _ esperado: String) {
    let formateador = Formateador(region: region)
    #expect(formateador.texto(importe) == esperado)
}
