fun unir(separador: String, vararg partes: String): String =
    partes.joinToString(separador)

unir("-")                       // cero argumentos: array vacio
unir("-", "a")                  // uno
unir("-", "a", "b", "c")        // tres
