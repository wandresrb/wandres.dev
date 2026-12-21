extension JSONDecoder.DateDecodingStrategy {
    static let tolerante = custom { decodificador in
        let texto = try decodificador.singleValueContainer().decode(String.self)
        let conFraccion = Date.ISO8601FormatStyle(includingFractionalSeconds: true)
        let sinFraccion = Date.ISO8601FormatStyle(includingFractionalSeconds: false)
        if let fecha = try? conFraccion.parse(texto) { return fecha }
        if let fecha = try? sinFraccion.parse(texto) { return fecha }
        throw DecodingError.dataCorrupted(
            .init(codingPath: decodificador.codingPath, debugDescription: "Fecha no reconocida: \(texto)")
        )
    }
}
