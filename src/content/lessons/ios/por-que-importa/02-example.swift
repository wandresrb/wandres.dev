Image(systemName: "trash")
    .accessibilityLabel("Eliminar tarea")
    .accessibilityIdentifier("boton.eliminar")   // estable para XCUITest

// En el test, el mismo arbol que usa VoiceOver:
let app = XCUIApplication()
app.buttons["boton.eliminar"].tap()
