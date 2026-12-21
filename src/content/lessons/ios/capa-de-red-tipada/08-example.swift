struct ServicioArticulos {
    let cliente: ClienteAPI

    func articulos(pagina: Int) async throws -> [Articulo] {
        try await cliente.enviar(.articulos(pagina: pagina)).compactMap(Articulo.init(dto:))
    }
}
