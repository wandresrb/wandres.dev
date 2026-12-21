// Dependencia REAL: el cliente sale del pedido, no hay como paralelizar
const pedido = await getPedido(pedidoId);
const cliente = await getCliente(pedido.clienteId); // necesita pedido
