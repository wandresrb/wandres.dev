// En la prueba: un objeto de pantalla concentra los selectores.
struct PantallaPerfil {
    let app: XCUIApplication

    var guardar: XCUIElement { app.buttons["perfil.boton.guardar"] }
    var aviso: XCUIElement { app.staticTexts["perfil.texto.aviso"] }

    @discardableResult
    func pulsarGuardar() -> Self {
        XCTAssertTrue(guardar.waitForExistence(timeout: 5))
        guardar.tap()
        return self
    }
}
