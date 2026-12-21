@get:Rule val baselineRule = BaselineProfileRule()

@Test fun generarPerfil() = baselineRule.collect(packageName = "com.ejemplo.app") {
    startActivityAndWait()
    val lista = device.findObject(By.res("lista_articulos"))
    repeat(3) { lista.fling(Direction.DOWN) }
    device.waitForIdle()
}
