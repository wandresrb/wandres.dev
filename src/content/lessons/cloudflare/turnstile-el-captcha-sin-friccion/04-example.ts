type Veredicto = {
  success: boolean;
  hostname?: string;
  action?: string;
  challenge_ts?: string;
  "error-codes"?: string[];
};

async function verificar(env: Env, token: string, ip: string): Promise<Veredicto> {
  const cuerpo = new FormData();
  cuerpo.append("secret", env.TURNSTILE_SECRET);
  cuerpo.append("response", token);
  cuerpo.append("remoteip", ip);
  cuerpo.append("idempotency_key", crypto.randomUUID());

  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: cuerpo,
  });
  return await r.json<Veredicto>();
}

export default {
  async fetch(request, env): Promise<Response> {
    const form = await request.formData();
    const token = String(form.get("cf-turnstile-response") ?? "");
    const ip = request.headers.get("CF-Connecting-IP") ?? "";

    const v = await verificar(env, token, ip);
    const valido = v.success && v.hostname === "ejemplo.com" && v.action === "contacto";

    if (!valido) {
      return new Response("Verificacion fallida", { status: 403 });
    }
    return new Response("Mensaje recibido", { status: 202 });
  },
} satisfies ExportedHandler<Env>;
