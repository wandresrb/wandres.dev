@Observable @MainActor
final class Feed {
    var articulos: [Articulo] = []

    func recargar() async {
        let nuevos = await api.articulos()   // trabajo fuera del hilo principal
        articulos = nuevos                   // escritura de vuelta en MainActor
    }
}
