// Cuerpo pequeno, muchas llamadas: la duplicacion es despreciable
inline fun <T> T.tambien(bloque: (T) -> Unit): T { bloque(this); return this }

// Cuerpo grande, muchas llamadas: la duplicacion es el problema
inline fun procesarLote(datos: List<Registro>, filtro: (Registro) -> Boolean) {
    // cuarenta lineas de validacion, normalizacion y escritura
}
