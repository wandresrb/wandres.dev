// Version 1. Contorsion: protocolo de un solo conformante mas su doble de test.
protocol ServicioUsuario {
    func cargar(id: String) async throws -> Usuario
}
