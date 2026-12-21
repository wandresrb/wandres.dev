struct Sobre: Codable { var version: Int; var contenido: Data }

enum FormatoBorradores {
  static let versionActual = 3
  static func decodificar(_ datos: Data) throws -> [Borrador] {
    let sobre = try JSONDecoder().decode(Sobre.self, from: datos)
    switch sobre.version {
    case 1: return try migrarDeV1(sobre.contenido)
    case 2: return try migrarDeV2(sobre.contenido)
    case 3: return try JSONDecoder().decode([Borrador].self, from: sobre.contenido)
    default: throw ErrorDeFormato.versionDelFuturo(sobre.version)
    }
  }

  static func codificar(_ valor: [Borrador]) throws -> Data {
    let contenido = try JSONEncoder().encode(valor)
    return try JSONEncoder().encode(Sobre(version: versionActual, contenido: contenido))
  }
}
