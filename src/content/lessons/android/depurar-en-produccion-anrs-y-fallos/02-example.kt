// En el arranque: recuperar por que murio el proceso la vez anterior.
val am = getSystemService(ActivityManager::class.java)
am.getHistoricalProcessExitReasons(packageName, 0, 5).forEach { salida ->
    if (salida.reason == ApplicationExitInfo.REASON_ANR) {
        val traza = salida.traceInputStream?.bufferedReader()?.readText()
        val migas = salida.processStateSummary?.decodeToString()
        registrar(traza, migas, salida.timestamp)
    }
}
