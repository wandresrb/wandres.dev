suspend fun obtener(id: String): Usuario {
    cache[id]?.let { return it }        // aqui no se suspende nada
    return red.cargar(id)               // aqui probablemente si
}
