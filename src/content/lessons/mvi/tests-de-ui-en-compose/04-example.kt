@Test
fun `pulsar aplicar emite el intent con el cupon escrito`() {
    val intents = mutableListOf<CarritoIntent>()

    composeTestRule.setContent {
        CarritoPantalla(
            estado = CarritoState(cupon = "VERANO"),
            alEnviar = { intents += it },
        )
    }

    composeTestRule.onNodeWithContentDescription("Aplicar cupon").performClick()

    assertEquals(listOf(CarritoIntent.AplicarCuponPulsado("VERANO")), intents)
}
