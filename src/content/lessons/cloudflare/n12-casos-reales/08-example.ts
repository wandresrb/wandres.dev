async scheduled(controller, env, ctx) {
  const destacados = await calcularDestacados(env); // costoso
  await env.KV.put("home:destacados", JSON.stringify(destacados), {
    expirationTtl: 600,
  });
}
