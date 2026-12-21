actor CacheImagenes {
    private var cache: [URL: Imagen] = [:]

    func imagen(para url: URL) async throws -> Imagen {
        if let ya = cache[url] { return ya }
        let descargada = try await red.descargar(url)   // suspension
        cache[url] = descargada
        return descargada
    }
}
