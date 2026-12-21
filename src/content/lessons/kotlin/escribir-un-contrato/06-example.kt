@OptIn(ExperimentalContracts::class)
fun exigirActivo(s: Sesion?) {
    contract { returns() implies (s != null) }    // si vuelvo, es que no era nulo
    if (s == null || !s.activa) error("sesion no utilizable")
}

@OptIn(ExperimentalContracts::class)
fun normalizar(t: String?): String? {
    contract { returnsNotNull() implies (t != null) }
    return t?.trim()?.takeIf { it.isNotEmpty() }
}

fun uso(s: Sesion?, t: String?) {
    exigirActivo(s)
    println(s.token)                       // estrechado tras la validacion

    val n = normalizar(t)
    if (n != null) println(t.length)       // estrechado por la tercera forma
}
