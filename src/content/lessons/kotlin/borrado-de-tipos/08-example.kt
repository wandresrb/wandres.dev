fun clasificar(valor: Any): String = when (valor) {
    // is List<String> -> "cadenas"   // error: no se puede comprobar un tipo borrado
    is List<*> -> "una lista de algo"
    is Map<*, *> -> "un mapa de algo"
    else -> "otra cosa"
}
