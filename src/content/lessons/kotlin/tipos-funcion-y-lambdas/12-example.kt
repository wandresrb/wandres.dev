fun medir(etiqueta: String, bloque: () -> Unit) {
    val inicio = System.nanoTime()
    bloque()
    println("$etiqueta: ${System.nanoTime() - inicio} ns")
}

medir("ordenacion") {
    lista.sorted()
}
