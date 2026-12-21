actor CacheImagenes {
    private enum Entrada {
        case enCurso(Task<Imagen, Error>)
        case lista(Imagen)
    }
    private var entradas: [URL: Entrada] = [:]

    func imagen(para url: URL) async throws -> Imagen {
        switch entradas[url] {
        case .lista(let img):
            return img
        case .enCurso(let tarea):
            return try await tarea.value          // nos sumamos al trabajo ajeno
        case nil:
            let tarea = Task { try await red.descargar(url) }
            entradas[url] = .enCurso(tarea)       // publicado ANTES de suspender
            do {
                let img = try await tarea.value
                if case .enCurso = entradas[url] { entradas[url] = .lista(img) }
                return img
            } catch {
                if case .enCurso = entradas[url] { entradas[url] = nil }
                throw error
            }
        }
    }
}
