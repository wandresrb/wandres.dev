// Módulo compartido por la aplicación y por su proceso auxiliar
distributed actor Indexador {
    typealias ActorSystem = MiSistemaLocal
    private var avance: Double = 0

    distributed func indexar(_ carpeta: URL) async throws -> Resumen {
        try await recorrer(carpeta) { self.avance = $0 }
    }

    distributed func progreso() -> Double { avance }
}
