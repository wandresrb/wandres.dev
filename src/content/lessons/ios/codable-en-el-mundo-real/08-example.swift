struct PerfilDTO: Decodable {
    let nombre: String
    let biografia: String?      // ausente o null, indistinguibles
    let etiquetas: [String]     // queremos lista vacia si falta

    init(from decoder: Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        nombre = try c.decode(String.self, forKey: .nombre)
        biografia = try c.decodeIfPresent(String.self, forKey: .biografia)
        etiquetas = try c.decodeIfPresent([String].self, forKey: .etiquetas) ?? []
    }
}
