// Correcto: el try esta DENTRO, envolviendo el trabajo suspendible
fun cargarPerfil(id: String) = intent {
    reduce { state.copy(cargando = true) }
    try {
        val perfil = repo.perfil(id)
        reduce { state.copy(perfil = perfil, cargando = false, error = null) }
    } catch (e: IOException) {
        reduce { state.copy(cargando = false, error = "Sin conexion") }
    }
}

// Inutil: el try esta FUERA. launch retorna de inmediato y no lanza nada aqui
try {
    scope.launch { repo.perfil(id) }   // el fallo ocurre despues, en otra rama
} catch (e: Exception) {
    // este bloque no se ejecutara jamas
}
