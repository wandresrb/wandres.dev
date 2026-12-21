@RunWith(AndroidJUnit4::class)
class MedicionDeArranque {

    @get:Rule val regla = MacrobenchmarkRule()

    @Test
    fun arranqueEnFrioConPerfil() = regla.measureRepeated(
        packageName = "com.ejemplo.app",
        metrics = listOf(StartupTimingMetric()),
        iterations = 20,
        startupMode = StartupMode.COLD,
        compilationMode = CompilationMode.Partial(),
    ) {
        pressHome()
        startActivityAndWait()
    }
}
