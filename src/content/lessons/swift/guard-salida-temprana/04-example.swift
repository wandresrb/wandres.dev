func procesar(_ datos: Data?) -> String? {
    if let datos = datos {
        if let texto = String(data: datos, encoding: .utf8) {
            if !texto.isEmpty {
                return texto.uppercased()
            } else {
                return nil
            }
        } else {
            return nil
        }
    } else {
        return nil
    }
}
