func testAccesibilidadDelPanel() throws {
    let app = XCUIApplication()
    app.launch()
    app.buttons["boton.panel"].tap()

    try app.performAccessibilityAudit(for: [.contrast, .hitRegion, .dynamicType]) { issue in
        // Devolver true marca el hallazgo como conocido y no falla el test
        issue.element?.identifier == "grafica.decorativa"
    }
}
