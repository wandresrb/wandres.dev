// Sin el cierre, el sensor conserva la referencia para siempre
fun sensor(): Flow<Lectura> = callbackFlow {
    val oyente = Oyente { trySend(it) }
    sensorManager.registrar(oyente)
    awaitClose { sensorManager.desregistrar(oyente) }   // imprescindible
}
