async scheduled(controller, env, ctx) {
  const r = await fetch("https://api.ejemplo.com/tarifas", {
    headers: { authorization: `Bearer ${env.API_KEY}` },
  });
  const tarifas = await r.json();
  const stmt = env.DB.prepare(
    "INSERT INTO tarifas (id, valor) VALUES (?, ?) " +
      "ON CONFLICT(id) DO UPDATE SET valor = excluded.valor",
  );
  await env.DB.batch(tarifas.map((t) => stmt.bind(t.id, t.valor)));
  ctx.waitUntil(registrarSync(env, tarifas.length));
}
