fun ubicaciones(cliente: LocationClient): Flow<Ubicacion> = callbackFlow {
    val escucha = object : LocationListener {
        override fun onLocation(u: Ubicacion) { trySend(u) }   // no suspende
        override fun onError(e: Throwable) { close(e) }
    }
    cliente.registrar(escucha)
    awaitClose { cliente.desregistrar(escucha) }   // se ejecuta al cancelar
}

// Terminales: cada uno enciende la produccion de una forma distinta
suspend fun ejemplos(f: Flow<Ubicacion>) {
    f.collect { u -> println(u) }        // consume todo hasta que termine
    val primera = f.first()              // consume una y cancela el resto
    val todas = f.toList()               // solo si el flujo termina
}
