@get:Rule val escenario = ActivityScenarioRule(MainActivity::class.java)

@Test fun alGuardarSeMuestraElMensaje() {
    onView(withId(R.id.campo_titulo)).perform(typeText("Compra"), closeSoftKeyboard())
    onView(withId(R.id.boton_guardar)).perform(click())
    onView(withText(R.string.nota_guardada)).check(matches(isDisplayed()))
}
