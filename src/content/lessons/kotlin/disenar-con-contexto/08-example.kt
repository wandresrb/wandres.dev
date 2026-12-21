// La biblioteca provee la puerta; el cliente no monta nada a mano
fun <R> enTransaccion(fuente: FuenteDatos, bloque: Transaccion.() -> R): R {
    val tx = fuente.abrir()
    try {
        val resultado = tx.bloque()   // el receptor sirve de argumento de contexto
        tx.confirmar()
        return resultado
    } catch (e: Throwable) {
        tx.deshacer()
        throw e
    }
}

// Y dentro del bloque todo lo que exija Transaccion resuelve solo
val total = enTransaccion(fuente) { guardar(datos); calcularTotal() }
