enum Metodo: String { case get = "GET", post = "POST", patch = "PATCH", delete = "DELETE" }

struct Endpoint<Respuesta: Decodable> {
    var metodo: Metodo = .get
    var ruta: String
    var query: [URLQueryItem] = []
    var cabeceras: [String: String] = [:]
    var cuerpo: Data? = nil

    func peticion(base: URL) throws -> URLRequest {
        var componentes = URLComponents(
            url: base.appending(path: ruta),
            resolvingAgainstBaseURL: false
        )
        componentes?.queryItems = query.isEmpty ? nil : query
        guard let url = componentes?.url else { throw ErrorRed.urlInvalida(ruta) }

        var peticion = URLRequest(url: url)
        peticion.httpMethod = metodo.rawValue
        peticion.httpBody = cuerpo
        cabeceras.forEach { peticion.setValue($1, forHTTPHeaderField: $0) }
        return peticion
    }
}
