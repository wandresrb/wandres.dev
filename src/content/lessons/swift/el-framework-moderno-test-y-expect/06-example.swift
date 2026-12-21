struct CarritoTests {
    let carrito: Carrito

    init() async throws {                 // sustituye a setUp
        carrito = try await Carrito.cargarDesdeFixture()
    }

    @Test func empiezaVacio() {
        #expect(carrito.articulos.isEmpty)
    }
}
