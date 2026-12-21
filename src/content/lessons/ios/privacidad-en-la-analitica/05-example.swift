// El invariante que hay que poder demostrar en una prueba
func testNoSeEnviaNadaSinConsentimiento() {
    let transporte = TransporteFalso()
    let analitica = Analitica(transporte: transporte,
                              consentimiento: .init(analitica: false))
    analitica.registrar(.notaGuardada(origen: .lista, longitud: .corta, adjuntos: 0))
    XCTAssertTrue(transporte.enviados.isEmpty)
}
