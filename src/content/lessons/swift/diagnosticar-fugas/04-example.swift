final class PresentadorTests: XCTestCase {
    func test_elPresentadorNoQuedaRetenido() {
        weak var referencia: Presentador?

        autoreleasepool {
            let sut = Presentador(servicio: ServicioFalso())
            referencia = sut
            sut.cargar()                 // ejercita el camino sospechoso
        }

        XCTAssertNil(referencia, "El presentador siguio vivo tras su ambito")
    }
}
