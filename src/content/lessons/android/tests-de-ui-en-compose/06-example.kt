composeTestRule.onNodeWithText("Añadir").performClick()
composeTestRule.onNodeWithText("Compra").assertIsDisplayed()   // ya sincronizado
