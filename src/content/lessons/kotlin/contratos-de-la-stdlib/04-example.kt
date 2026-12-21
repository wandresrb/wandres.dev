@OptIn(ExperimentalContracts::class)
fun estaVacio(t: String?): Boolean {
    contract { returns(false) implies (t != null) }
    return t == null || t.isEmpty()
}

fun etiqueta(t: String?): String {
    if (estaVacio(t)) return "vacio"
    return t.trim()   // ahora si: el contrato reinyecto el hecho
}
