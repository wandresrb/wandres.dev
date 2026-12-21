// Prueba que convierte la convencion en un invariante verificable
func testTodosLosEventosSiguenLaConvencion() {
    for evento in EventoDeProducto.todosLosCasosDeMuestra {
        XCTAssertTrue(evento.nombre.allSatisfy { $0.isLowercase || $0 == "_" || $0.isNumber })
        XCTAssertLessThanOrEqual(evento.propiedades.count, 6)
        XCTAssertFalse(evento.propiedades.keys.contains("nombre"))
    }
}
