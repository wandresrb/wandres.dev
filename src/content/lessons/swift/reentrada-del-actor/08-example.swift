// El llamante descarga fuera; el actor solo hace una escritura atomica
actor CacheSimple {
    private var cache: [URL: Imagen] = [:]
    func guardar(_ img: Imagen, para url: URL) { cache[url] = img }
    func leer(_ url: URL) -> Imagen? { cache[url] }
}
