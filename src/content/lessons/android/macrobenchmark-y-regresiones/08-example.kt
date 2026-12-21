@Test
fun desplazamientoDeLaLista() = regla.measureRepeated(
    packageName = "com.ejemplo.app",
    metrics = listOf(FrameTimingMetric(), TraceSectionMetric("CargaDeFila")),
    iterations = 15,
    startupMode = StartupMode.WARM,
    compilationMode = CompilationMode.Partial(),
    setupBlock = { startActivityAndWait() },
) {
    val lista = device.findObject(By.res("lista_inicio"))
    lista.setGestureMargin(device.displayWidth / 5)
    repeat(3) {
        lista.fling(Direction.DOWN)
        device.waitForIdle()
    }
}
