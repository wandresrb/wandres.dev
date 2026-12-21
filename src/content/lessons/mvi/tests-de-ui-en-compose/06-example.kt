// Costoso y ambiguo: el fallo puede venir del repositorio, del ViewModel o de la vista.
composeTestRule.setContent {
    CarritoRuta(viewModel = CarritoViewModel(RepositorioFake(exito = false)))
}
composeTestRule.onNodeWithText("Sin conexion").assertIsDisplayed()

// Barato e inequivoco: si falla, el defecto esta en la funcion que dibuja.
composeTestRule.setContent {
    CarritoPantalla(estado = CarritoState(error = "Sin conexion"), alEnviar = {})
}
composeTestRule.onNodeWithText("Sin conexion").assertIsDisplayed()
