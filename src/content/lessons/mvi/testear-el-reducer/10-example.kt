@Test
fun `aplicar el mismo cupon dos veces no cambia el estado`() {
    val unaVez = reducir(CarritoState(), CarritoIntent.AplicarCuponPulsado("VERANO"))
    val dosVeces = reducir(unaVez, CarritoIntent.AplicarCuponPulsado("VERANO"))
    assertEquals(unaVez, dosVeces)
}
