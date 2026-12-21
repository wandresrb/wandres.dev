struct PedidoAttributes: ActivityAttributes {
    struct ContentState: Codable, Hashable {
        var etapa: Etapa
        var llegadaPrevista: Date
        var repartidor: String?
    }
    let numeroPedido: String     // no cambia jamas
    let comercio: String
}
