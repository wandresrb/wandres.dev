// Sintoma: trabajo pesado ejecutandose DENTRO del turno del actor
actor Indice {
    private var mapa: [String: [Int]] = [:]

    func indexar(_ documento: String) {
        let tokens = analizarMorfologicamente(documento)   // 40 ms de CPU pura
        for (t, pos) in tokens { mapa[t, default: []].append(pos) }
    }
}

// Correccion: el computo fuera, la mutacion dentro
actor Indice2 {
    private var mapa: [String: [Int]] = [:]

    nonisolated func preparar(_ documento: String) -> [(String, Int)] {
        analizarMorfologicamente(documento)                // paralelizable
    }

    func fusionar(_ tokens: [(String, Int)]) {
        for (t, pos) in tokens { mapa[t, default: []].append(pos) }
    }
}
