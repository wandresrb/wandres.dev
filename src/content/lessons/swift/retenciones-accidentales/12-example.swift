func testModeloSeLibera() {
    weak var testigo: Modelo?
    do {
        let m = Modelo(); testigo = m
        m.arrancar()                       // registra timers, suscripciones, etc.
    }
    XCTAssertNil(testigo, "El modelo sigue vivo: hay un ciclo de retencion")
}
