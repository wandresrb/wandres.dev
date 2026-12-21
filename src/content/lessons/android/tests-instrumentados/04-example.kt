private val dispositivo = UiDevice.getInstance(InstrumentationRegistry.getInstrumentation())

@Test fun laNotificacionAbreElDetalle() {
    dispararNotificacionDePrueba()

    dispositivo.openNotification()
    dispositivo.wait(Until.hasObject(By.textContains("Compra")), 5_000)
    dispositivo.findObject(By.textContains("Compra")).click()

    composeTestRule.onNodeWithText("Detalle de la nota").assertIsDisplayed()
}
