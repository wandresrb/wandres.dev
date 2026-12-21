@Test
fun `el indicador de carga aparece aunque anime en bucle`() {
    composeTestRule.mainClock.autoAdvance = false

    composeTestRule.setContent {
        CarritoPantalla(estado = CarritoState(cargando = true), alEnviar = {})
    }

    composeTestRule.mainClock.advanceTimeBy(milliseconds = 250)
    composeTestRule.onNodeWithContentDescription("Cargando").assertExists()
}
