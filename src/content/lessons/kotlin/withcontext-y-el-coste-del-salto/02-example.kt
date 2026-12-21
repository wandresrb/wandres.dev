suspend fun cargarPerfil(id: Long): Perfil {
    val crudo = withContext(Dispatchers.IO) {     // salto de ida
        cliente.leerBloqueante(id)                 // se ejecuta en el pool de espera
    }                                              // salto de vuelta
    return analizar(crudo)                         // de nuevo en el dispatcher del llamante
}
