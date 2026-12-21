final class Cache {                 // toda la clase deja de ser sobrescribible
    private var mapa: [String: Data] = [:]
    func leer(_ k: String) -> Data? { mapa[k] }
}

class Servicio {
    final func normalizar(_ s: String) -> String { s.lowercased() }  // solo este metodo
    private func hash(_ s: String) -> Int { s.hashValue }            // implicitamente estatico
}
