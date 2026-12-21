func procesar(_ datos: Data?) -> String? {
    guard let datos else { return nil }
    guard let texto = String(data: datos, encoding: .utf8) else { return nil }
    guard !texto.isEmpty else { return nil }
    return texto.uppercased()
}
