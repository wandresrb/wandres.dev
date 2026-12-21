// abrir la sesion es sincrono, no lleva await
const session = env.DB.withSession("first-unconstrained");

const { results } = await session
  .prepare("SELECT * FROM pedidos WHERE usuario_id = ?")
  .bind(usuarioId)
  .run();
