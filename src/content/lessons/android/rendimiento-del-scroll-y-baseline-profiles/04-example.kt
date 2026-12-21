@get:Rule val benchmarkRule = MacrobenchmarkRule()

@Test fun scrollDeLaLista() = benchmarkRule.measureRepeated(
    packageName = "com.ejemplo.app",
    metrics = listOf(FrameTimingMetric()),
    compilationMode = CompilationMode.DEFAULT,
    startupMode = StartupMode.WARM,
    iterations = 10,
) {
    startActivityAndWait()
    val lista = device.findObject(By.res("lista_articulos"))
    lista.setGestureMargin(device.displayWidth / 5)
    repeat(3) { lista.fling(Direction.DOWN) }
}
