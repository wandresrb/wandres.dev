// La capa de envoltura: el unico sitio que ve el idioma ajeno
fun leerConfig(ruta: String): Result<Config> = runCatching {
    LectorJava().parse(ruta)          // declara excepcion comprobada
}

fun buscarUsuario(id: Long): Usuario? =
    repositorioJava.findById(id).orElse(null)   // opcional a nulable

fun crearPeticion(url: String, timeoutMs: Long = 5_000): Peticion =
    Peticion.Builder().url(url).timeout(timeoutMs).build()
