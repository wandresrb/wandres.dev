// Mal: el contrato obliga al llamante a conocer un detalle interno
suspend fun leerFichero(ruta: String): String =
    File(ruta).readText()                          // bloquea el dispatcher del llamante

// Bien: la funcion se hace responsable de donde corre
suspend fun leerFichero(ruta: String): String = withContext(Dispatchers.IO) {
    File(ruta).readText()
}
