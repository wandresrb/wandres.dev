// Antes
fun juntar(partes: List<String>): String {
    var s = ""
    for (p in partes) s += p          // cuadratico
    return s
}

// Despues: mismo tamano, misma claridad, coste lineal
fun juntarBien(partes: List<String>): String =
    buildString { for (p in partes) append(p) }
