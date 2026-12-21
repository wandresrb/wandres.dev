function cabeceraSesion(token: string): string {
  return [
    `sid=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "Secure",
    "SameSite=Lax",
    "Max-Age=604800",
  ].join("; ");
}

export async function sesionActual(request: Request, env: Env) {
  const cookie = request.headers.get("Cookie") ?? "";
  const bruto = /(?:^|;\s*)sid=([^;]+)/.exec(cookie)?.[1];
  if (!bruto) return null;
  const id = await verificar(decodeURIComponent(bruto), env.SECRETO_SESION);
  if (!id) return null;
  return env.SESIONES.get<{ usuario: string; rol: string }>(`s:${id}`, { type: "json" });
}
