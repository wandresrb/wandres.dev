suspend fun cargarPantalla() = coroutineScope {
    launch { repo.precalentarCache() }   // hijo 1
    launch { repo.registrarVisita() }    // hijo 2
    val datos = repo.perfil()            // trabajo del propio padre
    // el bloque no retorna aqui: espera tambien a los dos hijos
    datos
}
