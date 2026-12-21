@Test fun laListaAparecCuandoLlegaLaRespuesta() {
    composeTestRule.setContent { MiTema { PantallaNotas(viewModel = vmConRedLenta) } }

    composeTestRule.waitUntilExactlyOneExists(
        hasText("Compra"),
        timeoutMillis = 5_000,
    )
    composeTestRule.onNodeWithText("Compra").assertIsDisplayed()
}
