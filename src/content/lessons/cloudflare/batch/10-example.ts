await env.DB.batch([
  env.DB.prepare('INSERT INTO pedidos (id, usuario_id) VALUES (?, ?)').bind(pedidoId, usuarioId),
  env.DB.prepare('INSERT INTO lineas (pedido_id, producto, cantidad) VALUES (?, ?, ?)').bind(pedidoId, 'cafe', 2),
  env.DB.prepare('INSERT INTO lineas (pedido_id, producto, cantidad) VALUES (?, ?, ?)').bind(pedidoId, 'te', 1),
]);
