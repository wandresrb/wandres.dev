actor CargadorDeImagenes {
    static let compartido = CargadorDeImagenes()

    private let memoria: NSCache<NSString, UIImage> = {
        let c = NSCache<NSString, UIImage>()
        c.totalCostLimit = 80 * 1024 * 1024   // presupuesto explicito, en bytes
        return c
    }()
    private var enVuelo: [String: Task<UIImage, Error>] = [:]

    func imagen(de url: URL, lado: CGFloat) async throws -> UIImage {
        let clave = "\(url.absoluteString)|\(Int(lado))" as NSString   // URL + tamano

        if let lista = memoria.object(forKey: clave) { return lista }
        if let tarea = enVuelo[clave as String] { return try await tarea.value }

        let tarea = Task<UIImage, Error> {
            let (datos, _) = try await URLSession.shared.data(from: url)
            guard let reducida = reducir(datos: datos, lado: lado) else {
                throw URLError(.cannotDecodeContentData)
            }
            return reducida
        }
        enVuelo[clave as String] = tarea
        defer { enVuelo[clave as String] = nil }

        let imagen = try await tarea.value
        let coste = Int(imagen.size.width * imagen.size.height * imagen.scale * imagen.scale * 4)
        memoria.setObject(imagen, forKey: clave, cost: coste)
        return imagen
    }
}
