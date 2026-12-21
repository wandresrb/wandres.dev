init(from decoder: any Decoder) throws {
  let c = try decoder.container(keyedBy: CodingKeys.self)
  self.id = try c.decode(UUID.self, forKey: .id)
  self.texto = try c.decode(String.self, forKey: .texto)
  self.fijado = try c.decodeIfPresent(Bool.self, forKey: .fijado) ?? false
}
