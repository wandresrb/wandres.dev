suspend fun leerLineas(ruta: Path) = coroutineScope {
    val lineas = produce {
        Files.newBufferedReader(ruta).use { lector ->
            lector.lineSequence().forEach { send(it) }
        }
    }
    lineas.consumeEach(::procesar)   // la IOException llega aquí
}                                    // y además cancela este ámbito
