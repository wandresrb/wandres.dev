inline fun <T> conRecurso(r: AutoCloseable, bloque: () -> T): T =
    try { bloque() } finally { r.close() }

fun buscar(): String? {
    conRecurso(abrirFichero()) {
        return "encontrado"   // solo posible porque conRecurso es insertable
    }
    return null
}
