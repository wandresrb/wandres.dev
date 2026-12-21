@Test
fun `escribir cupon limpia el error anterior`() {
    val inicial = CarritoState(cupon = "", errorCupon = "Cupon no valido")
    val siguiente = reducir(inicial, CarritoIntent.CuponEscrito("VERANO"))
    assertEquals("VERANO", siguiente.cupon)
    assertNull(siguiente.errorCupon)
}
