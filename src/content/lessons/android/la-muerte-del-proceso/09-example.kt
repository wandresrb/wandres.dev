val am = getSystemService(ActivityManager::class.java)
val razones = am.getHistoricalProcessExitReasons(packageName, 0, 5)
razones.firstOrNull()?.let { salida ->
    // salida.reason distingue baja memoria de parada forzosa o fallo propio
    registrar("Salida anterior: " + salida.reason + " importancia " + salida.importance)
}
