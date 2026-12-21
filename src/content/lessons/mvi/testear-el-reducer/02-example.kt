@Test
fun `cantidad cambiada recalcula el total y no toca el cupon`() {
    val inicial = CarritoState(
        lineas = listOf(Linea(id = "a", precio = 10, unidades = 1)),
        cupon = "VERANO",
    )

    val siguiente = reducir(inicial, CarritoIntent.CantidadCambiada("a", unidades = 3))

    assertEquals(30, siguiente.total)
    assertEquals("VERANO", siguiente.cupon)
}
