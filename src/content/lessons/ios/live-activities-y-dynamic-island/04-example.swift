let contenido = ActivityContent(
    state: PedidoAttributes.ContentState(etapa: .preparando,
                                         llegadaPrevista: .now.addingTimeInterval(1800),
                                         repartidor: nil),
    staleDate: .now.addingTimeInterval(600),
    relevanceScore: 100
)

let actividad = try Activity.request(
    attributes: PedidoAttributes(numeroPedido: "A-1187", comercio: "La Tahona"),
    content: contenido,
    pushType: .token
)
