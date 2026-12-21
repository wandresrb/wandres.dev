@Test
fun enAnchoExpandidoSeVenLosDosPaneles() {
    composeTestRule.setContent {
        DeviceConfigurationOverride(
            DeviceConfigurationOverride.ForcedSize(DpSize(1024.dp, 800.dp)),
        ) {
            PantallaCorreo()
        }
    }

    composeTestRule.onNodeWithTag("panelLista").assertIsDisplayed()
    composeTestRule.onNodeWithTag("panelDetalle").assertIsDisplayed()
}
