@Test fun laTarjetaSeLeeComoUnaUnidad() {
    rule.setContent { TarjetaDeProducto(producto = ejemplo) }

    rule.onNodeWithContentDescription("Auriculares Modelo X, 89 euros")
        .assertExists()
        .assertHasClickAction()

    // ningun descendiente debe ser parada independiente
    rule.onAllNodesWithText("89 euros", useUnmergedTree = false)
        .assertCountEquals(0)
}
