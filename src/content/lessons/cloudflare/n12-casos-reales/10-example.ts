async scheduled(controller, env, ctx) {
  const usuarios = await env.DB.prepare(
    "SELECT id FROM usuarios WHERE requiere_sync = 1 LIMIT 1000",
  ).all();
  for (const u of usuarios.results) {
    await env.COLA.send({ tipo: "sync-usuario", id: u.id });
  }
}
