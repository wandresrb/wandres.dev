@Suite("Carrito de compra")
struct CarritoTests {
    let carrito: Carrito

    init() async throws {
        carrito = try await Carrito.nuevo()
    }

    @Test func empiezaVacio() {
        #expect(carrito.articulos.isEmpty)
    }

    @Suite("Descuentos")
    struct DescuentosTests {
        @Test func porVolumen() { /* … */ }
    }
}
