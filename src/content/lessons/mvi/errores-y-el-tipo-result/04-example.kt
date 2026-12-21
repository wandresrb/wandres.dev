suspend fun cargarResumen(id: PedidoId): Resultado<Resumen, FalloDeDatos> =
    pedidos.detalle(id)
        .flatMap { pedido -> usuarios.perfil(pedido.clienteId) }
        .map { perfil -> Resumen(perfil.nombre, perfil.direccion) }
