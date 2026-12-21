enum Categoria: String, Codable, CaseIterable {
    case libro, disco, pelicula
    case desconocida = "__desconocida__"

    init(from decoder: any Decoder) throws {
        let crudo = try decoder.singleValueContainer().decode(String.self)
        self = Categoria(rawValue: crudo) ?? .desconocida
    }
}
