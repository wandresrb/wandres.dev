// Version de alto nivel: siempre entrega la continuacion al bloque
suspend fun esperarValor(): Int = suspendCoroutine { cont ->
    fuente.registrar { valor -> cont.resume(valor) }
}
