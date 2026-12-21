#expect(pedido.esFacturable)                     // diagnóstico pobre
#expect(pedido.estado == .cerrado && pedido.total > 0)   // diagnóstico completo
