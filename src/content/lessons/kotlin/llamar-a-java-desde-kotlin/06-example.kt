fun interface Validador {
    fun valida(entrada: String): Boolean
}

fun registrar(v: Validador) { }

registrar { it.isNotBlank() }   // solo compila por la marca fun
