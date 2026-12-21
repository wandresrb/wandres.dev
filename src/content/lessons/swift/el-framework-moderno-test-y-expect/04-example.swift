import Testing

@Test("El carrito suma los precios de sus artículos")
func sumaDePrecios() {
    let carrito = Carrito(articulos: [Articulo(precio: 12), Articulo(precio: 30)])
    #expect(carrito.total == 42)
}
