extension Pedido {
    init(legado p: PedidoLegado) {
        switch (p.cliente, p.total, p.confirmadoEn) {
        case (let c?, let t?, let fecha?) where p.id != nil:
            self = .confirmado(PedidoConfirmado(id: p.id!, cliente: c,
                                                lineas: p.lineas, total: t,
                                                confirmadoEn: fecha))
        case (let c?, _, nil):
            self = .listo(cliente: c, lineas: p.lineas)
        default:
            self = .borrador(lineas: p.lineas)
        }
    }
}
