// esquema de las funciones de ambito
@OptIn(ExperimentalContracts::class)
inline fun <T, R> T.let(bloque: (T) -> R): R {
    contract { callsInPlace(bloque, InvocationKind.EXACTLY_ONCE) }
    return bloque(this)
}

fun configurar(): Config {
    val destino: String
    run { destino = leerDestino() }   // valido gracias al contrato
    return Config(destino)
}
