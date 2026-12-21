struct Borrador: Codable, Equatable, Identifiable, Sendable {
  let id: UUID
  var texto: String
  var fijado = false   // el valor por defecto NO se usa al decodificar
}
