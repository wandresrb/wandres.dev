// Prueba de humo por pantalla, barata y con enorme cobertura
func testAuditoriaDePantallasPrincipales() throws {
    let app = XCUIApplication()
    app.launch()
    for ruta in RutaPrincipal.allCases {
        navegar(app, a: ruta)
        try app.performAccessibilityAudit()
    }
}
