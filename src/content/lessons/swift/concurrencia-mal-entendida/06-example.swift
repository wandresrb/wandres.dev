let imagenes = try await withThrowingTaskGroup(of: (Int, Imagen).self) { grupo in
    for (i, url) in urls.enumerated() {
        grupo.addTask {
            let img = try await descargar(url)
            return (i, img)
        }
    }
    var salida = [Int: Imagen]()
    for try await (i, img) in grupo { salida[i] = img }
    return urls.indices.map { salida[$0]! }
}
