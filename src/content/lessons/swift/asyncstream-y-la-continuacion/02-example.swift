func posiciones(del sensor: Sensor) -> AsyncStream<Posicion> {
    AsyncStream { continuation in
        sensor.alRecibir = { punto in
            continuation.yield(punto)
        }
        sensor.alTerminar = {
            continuation.finish()
        }
        sensor.empezar()
    }
}
