@MainActor
final class ModeloPantalla: ObservableObject {
    @Published private(set) var titulo = ""

    func cargar(id: Int) async {
        let texto = await servicio.titulo(de: id)   // sale del hilo principal
        titulo = texto                              // vuelve, y el compilador lo sabe
    }
}
