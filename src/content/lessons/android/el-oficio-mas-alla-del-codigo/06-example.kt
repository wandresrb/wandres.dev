// Umbral escrito y comprobado por la maquina, no por la memoria de nadie.
@Test
fun arranqueEnFrioDentroDelUmbral() = benchmarkRule.measureRepeated(
    packageName = "com.ejemplo.app",
    metrics = listOf(StartupTimingMetric()),
    iterations = 15,
    startupMode = StartupMode.COLD,
) {
    pressHome()
    startActivityAndWait()
}
