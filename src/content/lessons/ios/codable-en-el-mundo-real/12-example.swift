enum EstadoPedido: String, Decodable {
    case pendiente, enviado, entregado, desconocido

    init(from decoder: Decoder) throws {
        let bruto = try decoder.singleValueContainer().decode(String.self)
        self = EstadoPedido(rawValue: bruto) ?? .desconocido
    }
}
