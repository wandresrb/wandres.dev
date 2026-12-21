// Antipatron: bloquea un hilo del pool cooperativo
func leer() async -> Datos {
    let sem = DispatchSemaphore(value: 0)
    var r: Datos!
    cola.async { r = self.leerInterno(); sem.signal() }
    sem.wait()                                        // hilo bloqueado
    return r
}

// Puente correcto: la suspension es real, no simulada
func leer() async -> Datos {
    await withCheckedContinuation { cont in
        cola.async { cont.resume(returning: self.leerInterno()) }
    }
}
