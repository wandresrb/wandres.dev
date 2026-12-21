fun contarCoincidencias(valores: List<Int?>, objetivo: Int): Int {
    var n = 0
    for (v in valores) if (v == objetivo) n++   // desempaqueta y compara con nulo
    return n
}

fun contarRapido(valores: IntArray, objetivo: Int): Int {
    var n = 0
    for (v in valores) if (v == objetivo) n++   // comparacion numerica pura
    return n
}
