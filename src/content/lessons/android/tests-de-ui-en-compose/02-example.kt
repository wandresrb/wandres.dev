@get:Rule val composeTestRule = createComposeRule()

@Test fun elBotonDeGuardarSeHabilitaConTextoValido() {
    composeTestRule.setContent { MiTema { FormularioNota(estado = EstadoNota.vacio) } }

    composeTestRule.onRoot().printToLog("ARBOL")   // diagnostico, no afirmacion

    composeTestRule.onNodeWithText("Guardar").assertIsNotEnabled()
    composeTestRule.onNodeWithContentDescription("Titulo de la nota").performTextInput("Compra")
    composeTestRule.onNodeWithText("Guardar").assertIsEnabled()
}
