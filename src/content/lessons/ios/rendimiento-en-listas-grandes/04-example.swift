@MainActor
final class PaginaArticulos {
    private(set) var articulos: [Articulo] = []
    private var cursor: String?
    private var cargando = false
    private(set) var hayMas = true

    func cargarSiguienteSiHaceFalta() async {
        guard !cargando, hayMas else { return }   // idempotente por construccion
        cargando = true
        defer { cargando = false }
        let pagina = try? await api.articulos(desde: cursor, limite: 40)
        guard let pagina else { return }
        articulos.append(contentsOf: pagina.elementos)
        cursor = pagina.cursorSiguiente
        hayMas = pagina.cursorSiguiente != nil
    }
}
