fun resumir(entrada: Any?, respaldo: String?): String {
    val v = entrada ?: respaldo ?: error("sin datos")
    // v: Any, no nulo, porque las dos aristas nulas terminaron en Nothing

    if (v is Int && v > 0) {
        return "positivo " + v      // v: Int en ambos lados de la conjuncion
    }

    return when (v) {
        is CharSequence -> v.trim().toString()   // v: CharSequence
        is Collection<*> -> v.size.toString()    // v: Collection
        else -> v.toString()                     // v: Any, sin mas hechos
    }
}
