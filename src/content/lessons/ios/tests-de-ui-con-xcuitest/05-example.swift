final class CompraTests: XCTestCase {
    private var app: XCUIApplication!

    override func setUp() {
        continueAfterFailure = false
        app = XCUIApplication()
        app.launchArguments = ["-modoPruebas", "-almacenLimpio", "-sinAnimaciones"]
        app.launchEnvironment = ["SESION": "usuario.demo", "CATALOGO": "fijo"]
        app.launch()
    }
}
