// El icono no existe como nodo propio en el arbol fusionado
composeTestRule
    .onNodeWithContentDescription("Nota favorita", useUnmergedTree = true)
    .assertExists()
