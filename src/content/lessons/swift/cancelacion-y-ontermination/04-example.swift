func posiciones(del sensor: Sensor) -> AsyncStream<Posicion> {
    AsyncStream { continuation in
        sensor.alRecibir = { continuation.yield($0) }
        sensor.empezar()

        continuation.onTermination = { motivo in
            sensor.parar()                  // se ejecuta pase lo que pase
            sensor.alRecibir = nil
        }
    }
}
