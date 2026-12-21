export default {
  async fetch(request, env, ctx): Promise<Response> {
    const ip = request.headers.get("CF-Connecting-IP") ?? "sin-ip";

    // 1. barato y local: contiene el volumen antes de gastar nada
    const tasa = await env.LIMITE_FORM.limit({ key: `form:${ip}` });
    if (!tasa.success) {
      return new Response("Demasiados envios", {
        status: 429,
        headers: { "Retry-After": "60" },
      });
    }

    // 2. una subpeticion: solo para quien ya paso el filtro anterior
    const form = await request.formData();
    const veredicto = await verificarTurnstile(env, form, ip);
    if (!veredicto.success || veredicto.action !== "contacto") {
      return new Response("Verificacion fallida", { status: 403 });
    }

    // 3. lo caro: escrituras, correo, inferencia
    ctx.waitUntil(env.COLA_CONTACTO.send(Object.fromEntries(form)));
    return new Response("Recibido", { status: 202 });
  },
} satisfies ExportedHandler<Env>;
