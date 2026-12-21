final class Pedido {
    var id: UUID?
    var cliente: Cliente?
    var lineas: [Linea] = []
    var total: Decimal?
    var confirmadoEn: Date?
}

func imprimir(_ p: Pedido) {
    print("Pedido \(p.id!) de \(p.cliente!.nombre): \(p.total!)")
}
