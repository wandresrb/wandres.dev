// Mal: 1 mas N cruces
const pedidos = await db.consultar('SELECT * FROM pedidos LIMIT 200');
for (const p of pedidos) {
  p.cliente = await db.consultar('SELECT * FROM clientes WHERE id = ?', [p.cliente_id]);
}

// Bien: un cruce, la union donde debe estar
const pedidos = await db.consultar(
  'SELECT p.*, c.nombre FROM pedidos p JOIN clientes c ON c.id = p.cliente_id LIMIT 200'
);
