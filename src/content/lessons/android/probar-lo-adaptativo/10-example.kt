// Cambiar el estado real del dispositivo dentro de la prueba
@Test
fun elFormularioConservaLoEscritoAlGirar() {
    composeTestRule.onNodeWithTag("campoNombre").performTextInput("Adriana")
    onDevice().setScreenOrientation(ScreenOrientation.LANDSCAPE)
    composeTestRule.onNodeWithTag("campoNombre").assertTextContains("Adriana")
}
