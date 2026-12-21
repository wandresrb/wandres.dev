// Reinicia estadisticas, ejercita la funcionalidad y vuelca el resultado
// adb shell dumpsys batterystats --reset
// adb shell dumpsys batterystats --enable full-wake-history
// ... uso real de la aplicacion ...
// adb shell dumpsys batterystats > estadisticas.txt

class Sesion(private val cliente: FusedLocationProviderClient) {
    private var fijaciones = 0
    private var milisEncendido = 0L

    fun registrar(inicio: Long, fin: Long) {
        fijaciones++
        milisEncendido += fin - inicio
        Trace.setCounter("gnss_ms_acumulados", milisEncendido)
    }
}
