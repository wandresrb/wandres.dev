import XCTest

final class PruebasDeRendimiento: XCTestCase {
    func testTiempoDeLanzamiento() {
        let opciones = XCTMeasureOptions()
        opciones.iterationCount = 10
        measure(metrics: [XCTApplicationLaunchMetric()], options: opciones) {
            XCUIApplication().launch()
        }
    }

    func testDesplazamientoDeLaLista() {
        let app = XCUIApplication()
        app.launch()
        let intervalo = XCTOSSignpostMetric.scrollDecelerationMetric
        measure(metrics: [intervalo]) {
            app.tables.firstMatch.swipeUp(velocity: .fast)
        }
    }
}
