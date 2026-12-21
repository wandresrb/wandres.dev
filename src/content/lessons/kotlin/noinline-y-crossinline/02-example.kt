inline fun ejecutar(bloque: () -> Unit) {
    bloque()                      // unico uso permitido
}

inline fun invalida(bloque: () -> Unit) {
    val guardado = bloque         // error: uso ilegal del parametro insertable
    registrar(guardado)
}
