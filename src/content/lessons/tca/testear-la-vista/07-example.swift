final class HumoTests: XCTestCase {
  func testArranqueYCompraMinima() {
    let app = XCUIApplication()
    app.launchEnvironment["PRUEBA_DE_UI"] = "1"
    app.launch()

    app.buttons["Catalogo"].tap()
    app.cells.firstMatch.tap()
    app.buttons["Comprar"].tap()
    XCTAssertTrue(app.staticTexts["Pedido confirmado"].waitForExistence(timeout: 5))
  }
}
