import XCTest

final class CarritoTests: XCTestCase {
    func testSumaLosPreciosDeLosArticulos() {
        let carrito = Carrito(articulos: [Articulo(precio: 12), Articulo(precio: 30)])
        XCTAssertEqual(carrito.total, 42)
    }
}
