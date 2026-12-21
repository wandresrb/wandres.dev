fun ubicaciones(): Flow<Ubicacion> = callbackFlow {
    val oyente = OyenteDeUbicacion { u -> trySend(u) }
    servicio.registrar(oyente)
    awaitClose { servicio.desregistrar(oyente) }
}
