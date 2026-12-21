suspend fun sumarPesado(datos: List<Long>): Long {
    var total = 0L
    for ((i, d) in datos.withIndex()) {
        if (i % 1_000 == 0) currentCoroutineContext().ensureActive()
        total += transformar(d)
    }
    return total
}

// Variante que cede el turno en un despachador compartido
suspend fun recorrer(datos: List<Long>) {
    for (d in datos) {
        yield()
        procesar(d)
    }
}
