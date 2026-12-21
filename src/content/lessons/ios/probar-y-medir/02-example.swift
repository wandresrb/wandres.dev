import StoreKitTest

func testElFalloDeCobroNoExpulsaAlUsuarioEnGracia() async throws {
    let sesion = try SKTestSession(configurationFileNamed: "Catalogo")
    sesion.clearTransactions()
    sesion.timeRate = .oneRenewalEveryThirtySeconds

    try await sesion.buyProduct(identifier: "pro.mensual")
    var derechos = Derechos()
    await derechos.recalcular()
    XCTAssertTrue(derechos.tieneAccesoPro)

    try sesion.expireSubscription(productIdentifier: "pro.mensual")
    await derechos.recalcular()
    XCTAssertFalse(derechos.tieneAccesoPro)
}
