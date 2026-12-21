const session = env.DB.withSession("first-primary");

// escribe: siempre va a la primaria
await session.prepare("INSERT INTO pedidos (usuario_id, total) VALUES (?, ?)")
  .bind(usuarioId, 4200).run();

// lee: aunque la sirva una replica, vera la insercion anterior
const { results } = await session
  .prepare("SELECT * FROM pedidos WHERE usuario_id = ?")
  .bind(usuarioId).all();
