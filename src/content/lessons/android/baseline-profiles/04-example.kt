@RunWith(AndroidJUnit4::class)
class GeneradorDePerfil {

    @get:Rule val regla = BaselineProfileRule()

    @Test
    fun recorridoCritico() = regla.collect(
        packageName = "com.ejemplo.app",
        includeInStartupProfile = true,
    ) {
        pressHome()
        startActivityAndWait()
        // Solo lo que hace la mayoria en los primeros segundos
        device.findObject(By.res("lista_inicio")).fling(Direction.DOWN)
        device.waitForIdle()
    }
}
