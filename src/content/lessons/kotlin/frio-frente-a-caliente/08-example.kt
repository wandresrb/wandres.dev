fun ubicaciones(): Flow<Ubicacion> = callbackFlow {
    val oyente = Oyente { trySend(it) }        // el mundo no puede suspender
    servicio.registrar(oyente)
    awaitClose { servicio.dar_de_baja(oyente) } // uno por recolector
}
