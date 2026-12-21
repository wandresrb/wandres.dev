// Estrato 1. Decision: una llamada y una igualdad, sin corrutinas ni dobles.
val siguiente = reducir(CarritoState(), CarritoIntent.ReintentoPulsado)
assertTrue(siguiente.cargando)

// Estrato 2. Orquestacion: dispatcher de test y aserciones sobre la traza.
viewModel.state.test {
    assertEquals(CarritoState(), awaitItem())
    viewModel.enviar(CarritoIntent.ReintentoPulsado)
    assertTrue(awaitItem().cargando)
    assertFalse(awaitItem().cargando)
}

// Estrato 3. Presentacion: arbol de semantica y gestos simulados.
composeTestRule.onNodeWithText("Reintentar").performClick()
composeTestRule.onNodeWithText("Sin conexion").assertIsDisplayed()
