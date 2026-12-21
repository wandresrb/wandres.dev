// contrato ancho: todos conocen los veinte campos y recompilan con cada uno
export type Pedido = { id: string; lineas: Linea[]; /* ...dieciocho mas */ }

// contratos estrechos: cada consumidor depende solo de lo que usa
export type PedidoResumen = { id: PedidoId; total: number }
export type PedidoCancelable = { id: PedidoId; estado: EstadoPedido }
