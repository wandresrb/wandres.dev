struct PedidoConfirmado {
    let id: UUID
    let cliente: Cliente
    let lineas: [Linea]       // invariante: no vacio
    let total: Decimal
    let confirmadoEn: Date
}

enum Pedido {
    case borrador(lineas: [Linea])
    case listo(cliente: Cliente, lineas: [Linea])
    case confirmado(PedidoConfirmado)
}

func imprimir(_ p: Pedido) -> String {
    switch p {
    case .borrador(let lineas):        return "Borrador con \(lineas.count) lineas"
    case .listo(let cliente, _):       return "Pendiente de \(cliente.nombre)"
    case .confirmado(let c):           return "Pedido \(c.id) de \(c.cliente.nombre): \(c.total)"
    }
}
