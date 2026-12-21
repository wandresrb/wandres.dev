function clave(request: Request, usuario: { id: string } | null, operacion: string): string {
  const ip = request.headers.get("CF-Connecting-IP") ?? "sin-ip";
  const sujeto = usuario ? `u:${usuario.id}` : `ip:${ip}`;
  return `${operacion}:${sujeto}`;
}

const login = await env.LIMITE_LOGIN.limit({ key: clave(request, null, "login") });
const api = await env.LIMITE_API.limit({ key: clave(request, usuario, "api") });
