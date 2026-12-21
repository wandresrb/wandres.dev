fun sinCaptura(lista: List<Int>) {
    // La misma instancia se reutiliza en todas las llamadas
    lista.forEach { println(it) }
}

fun conCaptura(lista: List<Int>, prefijo: String) {
    // Una instancia nueva por cada llamada a conCaptura
    lista.forEach { println(prefijo + it) }
}
