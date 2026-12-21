enum ErrorDePedido: String, Codable, Error {
    case sinStock, duplicado, cerrado
}

distributed func registrar(_ p: Pedido) throws -> Recibo {
    guard abierto else { throw ErrorDePedido.cerrado }
    ...
}
