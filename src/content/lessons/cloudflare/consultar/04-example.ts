// dos parametros, rellenados en orden
const porNombre = env.DB
  .prepare('SELECT * FROM pedidos WHERE usuario_id = ? AND estado = ?')
  .bind(usuarioId, 'pendiente');

// marcador numerado: el mismo valor reutilizado en dos posiciones
const porRango = env.DB
  .prepare('SELECT * FROM eventos WHERE inicio >= ?1 AND fin <= ?1')
  .bind(fecha);
