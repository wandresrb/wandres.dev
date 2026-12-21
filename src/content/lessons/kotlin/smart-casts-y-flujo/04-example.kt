fun longitud(texto: String?): Int {
    if (texto == null) return 0
    return texto.length            // aqui ya es String: la rama nula no llega
}

fun util(texto: String?): Boolean =
    texto != null && texto.isNotBlank()   // el lado derecho ya lo ve como String

fun describir(v: Any?): String = when (v) {
    null -> "ausente"
    is Int -> "entero " + (v + 1)
    is String -> v.uppercase()
    else -> v.toString()
}
