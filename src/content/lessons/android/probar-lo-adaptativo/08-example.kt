@get:Rule val reglaDePliegue = WindowLayoutInfoPublisherRule()

@Test
fun enModoMesaLosControlesBajanAbajo() {
    reglaDePliegue.simulateTabletopMode(composeTestRule)   // pliegue horizontal, medio abierto
    composeTestRule.onNodeWithTag("controles").assertIsDisplayed()
}
