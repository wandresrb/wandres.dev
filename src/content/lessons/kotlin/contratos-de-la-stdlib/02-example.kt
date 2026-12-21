fun estaVacio(t: String?): Boolean = t == null || t.isEmpty()

fun etiqueta(t: String?): String {
    if (estaVacio(t)) return "vacio"
    // return t.trim()   // denegado: el booleano no dice nada sobre t
    return t!!.trim()
}
