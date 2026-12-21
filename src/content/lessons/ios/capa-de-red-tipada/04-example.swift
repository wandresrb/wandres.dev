extension Endpoint where Respuesta == [ArticuloDTO] {
    static func articulos(pagina: Int) -> Endpoint {
        Endpoint(ruta: "v1/articulos", query: [URLQueryItem(name: "page", value: "\(pagina)")])
    }
}
