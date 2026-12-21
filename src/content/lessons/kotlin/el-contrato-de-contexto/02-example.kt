// Falla en ejecucion con un mensaje sobre la invariante del flujo
val roto = flow {
    withContext(Dispatchers.IO) {
        emit(leerFichero())
    }
}
