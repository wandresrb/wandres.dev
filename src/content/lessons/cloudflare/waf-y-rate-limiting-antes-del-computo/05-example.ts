const yo = await identidad(request);
if (!yo) return new Response("no autorizado", { status: 403 });

const { success } = await env.POR_USUARIO.limit({ key: yo.sub });
if (!success) {
  return new Response("demasiadas peticiones", {
    status: 429,
    headers: { "Retry-After": "60" },
  });
}
