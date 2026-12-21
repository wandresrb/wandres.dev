suspend fun leerConPlazo(c: ReceiveChannel<Dato>): Dato? = select {
    c.onReceive { it }
    onTimeout(500) { null }        // camino alternativo, no cancelación
}
