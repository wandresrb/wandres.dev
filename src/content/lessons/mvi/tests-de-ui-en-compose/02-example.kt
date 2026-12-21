@get:Rule
val composeTestRule = createComposeRule()

@Test
fun `el boton de reintentar aparece en estado de error`() {
    composeTestRule.setContent {
        CarritoPantalla(estado = CarritoState(error = "Sin conexion"), alEnviar = {})
    }

    composeTestRule.onNodeWithText("Reintentar").assertIsDisplayed()
}
