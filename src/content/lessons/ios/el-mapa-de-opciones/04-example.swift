struct Persistencia {
    // Preferencia: acotada, no secreta, sin consultas
    var ordenPreferido: OrdenLista {
        get { OrdenLista(rawValue: defaults.string(forKey: "orden") ?? "") ?? .fecha }
        set { defaults.set(newValue.rawValue, forKey: "orden") }
    }

    // Secreto: al llavero, siempre
    func tokenDeSesion() throws -> Data? {
        try llavero.leer(servicio: "api", cuenta: "sesion")
    }

    // Conjunto creciente y consultable: almacen con indices
    let contenedor: ModelContainer

    // Regenerable y voluminoso: archivo excluido de la copia
    let cacheDeImagenes: URL
}
