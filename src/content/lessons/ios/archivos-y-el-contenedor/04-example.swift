struct Nota: Codable, Identifiable {
    let id: UUID
    var titulo: String
    var cuerpo: String
    var modificada: Date
}

func guardar(_ notas: [Nota], en url: URL) throws {
    let codificador = JSONEncoder()
    codificador.dateEncodingStrategy = .iso8601
    codificador.outputFormatting = [.sortedKeys]
    let datos = try codificador.encode(notas)
    try datos.write(to: url, options: [.atomic, .completeFileProtection])
}

func cargar(desde url: URL) throws -> [Nota] {
    guard FileManager.default.fileExists(atPath: url.path(percentEncoded: false)) else {
        return []
    }
    let decodificador = JSONDecoder()
    decodificador.dateDecodingStrategy = .iso8601
    return try decodificador.decode([Nota].self, from: Data(contentsOf: url))
}
