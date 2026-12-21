fun imprimirPositivos(numeros: List<Int>) {
    numeros.forEach { n ->
        if (n < 0) return@forEach   // equivale a continue
        println(n)
    }
}

val longitudes = palabras.map { p ->
    if (p.isBlank()) return@map 0   // devuelve el valor de esta iteracion
    p.length
}
