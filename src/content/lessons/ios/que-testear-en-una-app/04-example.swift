// Regresion: nace de un fallo concreto y lleva su rastro en el nombre.
@Test func elTotalNoSeRedondeaHaciaArribaEnLaSegundaMoneda() {
    var carrito = Carrito(moneda: .yen)   // el yen no tiene decimales
    carrito.anadir(Articulo(precio: 105), cantidad: 1)
    carrito.aplicar(cupon: .porcentaje(10))
    #expect(carrito.total == 94)          // APP-311: antes devolvia 95
}
