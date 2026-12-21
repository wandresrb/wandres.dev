// Una prueba barata que impide que la deuda crezca en silencio
func testTodasLasClavesTienenTraduccion() throws {
    for idioma in Bundle.main.localizations where idioma != "Base" {
        let paquete = try XCTUnwrap(Bundle(path: Bundle.main.path(
            forResource: idioma, ofType: "lproj") ?? ""))
        for clave in clavesCriticas {
            let valor = paquete.localizedString(forKey: clave, value: nil, table: nil)
            XCTAssertNotEqual(valor, clave, "Falta \(clave) en \(idioma)")
        }
    }
}
