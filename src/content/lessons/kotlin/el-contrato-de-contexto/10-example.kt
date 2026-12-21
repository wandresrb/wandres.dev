// Viola la transparencia: captura tambien lo que falle abajo
val opaco = flow {
    try {
        emit(1)                 // si el recolector lanza, cae aqui
    } catch (e: Exception) {
        emit(-1)                // emitir desde el catch es lo prohibido
    }
}
