@MainActor
@Suite("Modelo de vista")
struct ModeloDeVistaTests {
    @Test func actualizaElEstadoAlCargar() async throws {
        let modelo = ModeloDeVista()          // aislado al actor principal
        await modelo.cargar()
        #expect(modelo.estado == .cargado)
    }
}
