@Test fun aMitadDeLaTransicionSiguenLosDosPaneles() {
    composeTestRule.mainClock.autoAdvance = false
    composeTestRule.onNodeWithText("Abrir detalle").performClick()

    composeTestRule.mainClock.advanceTimeBy(150)
    composeTestRule.onNodeWithTag("panelLista").assertIsDisplayed()
    composeTestRule.onNodeWithTag("panelDetalle").assertIsDisplayed()
}
