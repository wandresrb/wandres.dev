// No compila: el punto de suspensión está dentro de la sección crítica.
synchronized(cerrojo) {
    val dato = repositorio.leer(id)   // función suspendida
    cache[id] = dato
}
