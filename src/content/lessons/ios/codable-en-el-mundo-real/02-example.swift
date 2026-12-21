struct ArticuloDTO: Decodable {
    let id: UUID
    let titulo: String
    let urlPortada: URL?

    enum CodingKeys: String, CodingKey {
        case id
        case titulo = "title"
        case urlPortada = "cover_image_url"
    }
}
