inline fun conFallback(
    principal: () -> String,
    noinline respaldo: () -> String
): String {
    val resultado = runCatching { principal() }
    return resultado.getOrElse { registrarYUsar(respaldo) }
}

fun registrarYUsar(f: () -> String): String = f()
