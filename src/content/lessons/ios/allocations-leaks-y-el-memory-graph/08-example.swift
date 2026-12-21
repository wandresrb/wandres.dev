@Test func elModeloNoSobreviveASuVista() {
    weak var debil: Modelo?
    do {
        let modelo = Modelo()
        debil = modelo
        modelo.observar(FuenteFalsa())
    }
    #expect(debil == nil)
}
