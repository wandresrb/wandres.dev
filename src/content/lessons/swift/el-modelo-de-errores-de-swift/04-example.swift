func confirmarPedido() throws -> Recibo {   // decide propagar
    try cobrar(total)
}

func confirmarPedidoSeguro() -> Recibo? {   // decide absorber
    try? cobrar(total)
}
