async function clavesEnKv(env: Env, ctx: ExecutionContext) {
  const guardado = await env.CACHE.get("access-jwks", "json");
  if (guardado) return guardado;
  const respuesta = await fetch(`${EMISOR}/cdn-cgi/access/certs`);
  const jwks = await respuesta.json();
  ctx.waitUntil(env.CACHE.put("access-jwks", JSON.stringify(jwks), { expirationTtl: 3600 }));
  return jwks;
}
