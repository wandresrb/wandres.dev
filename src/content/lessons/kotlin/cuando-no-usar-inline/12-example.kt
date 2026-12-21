inline fun <reified T> leerConfiguracion(
    ruta: String,
    alFallar: (Throwable) -> T
): T = try {
    leerYConvertir(ruta, T::class.java) as T
} catch (e: Throwable) {
    alFallar(e)
}

// Todo el volumen vive aqui y se compila una sola vez
private fun leerYConvertir(ruta: String, tipo: Class<*>): Any { /* muchas lineas */ }
