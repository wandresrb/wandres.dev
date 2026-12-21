func cargarPublicaciones() async throws -> [Publicacion] {
    let url = URL(string: "https://jsonplaceholder.typicode.com/posts")!
    let (datos, respuesta) = try await URLSession.shared.data(from: url)

    guard let http = respuesta as? HTTPURLResponse, http.statusCode == 200 else {
        throw ErrorRed.codigoInvalido
    }
    return try JSONDecoder().decode([Publicacion].self, from: datos)
}

enum ErrorRed: Error { case codigoInvalido }
