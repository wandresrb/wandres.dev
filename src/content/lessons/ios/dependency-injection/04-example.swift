protocol ServicioFeed {
    func publicaciones() async throws -> [Publicacion]
}

@Observable
class Feed {
    private let servicio: ServicioFeed
    init(servicio: ServicioFeed) {          // BIEN: inyectado
        self.servicio = servicio
    }
    func cargar() async { /* usa self.servicio */ }
}
