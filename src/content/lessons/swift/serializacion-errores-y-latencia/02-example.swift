struct Pedido: Codable, Sendable {
    let id: UUID
    let lineas: [Linea]
    let creado: Date
}

distributed actor Almacen {
    typealias ActorSystem = ClusterSystem

    distributed func registrar(_ pedido: Pedido) throws -> Recibo { ... }

    // No compila: una clausura no sabe convertirse en bytes
    // distributed func alRecibir(_ accion: @Sendable () -> Void) { }
}
