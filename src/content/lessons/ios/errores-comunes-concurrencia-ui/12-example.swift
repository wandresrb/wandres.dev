@MainActor
final class BusquedaViewModel {
    private var generacion = 0
    var resultados: [Item] = []

    func buscar(_ termino: String) async {
        generacion += 1
        let mia = generacion
        let datos = (try? await api.buscar(termino)) ?? []
        guard mia == generacion else { return }   // llegué tarde: me callo
        resultados = datos
    }
}
