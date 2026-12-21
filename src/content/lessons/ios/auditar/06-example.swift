// Contrato explicito: si alguien rompe la semantica, el test lo dice
func testLaFilaEsUnSoloElementoAccionable() throws {
    let app = XCUIApplication()
    app.launch()
    let fila = app.buttons["fila.tarea"]
    XCTAssertTrue(fila.exists)
    XCTAssertEqual(fila.label, "Comprar pan, pendiente")
    XCTAssertTrue(fila.isHittable)
}
