import Testing

// Ejecuta todo el camino. No fija nada.
@Test func seCreaElCarrito() {
    var carrito = Carrito()
    carrito.anadir(Articulo(precio: 100), cantidad: 3)
    #expect(carrito.articulos.isEmpty == false)
}

// Ejecuta las mismas lineas. Fija una regla que alguien pactó.
@Test func elDescuentoPorVolumenSeAplicaDesdeTresUnidades() {
    var carrito = Carrito()
    carrito.anadir(Articulo(precio: 100), cantidad: 3)
    #expect(carrito.total == 270)
}
