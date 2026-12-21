const claims = await identidad(request);
if (!claims) return new Response("no autorizado", { status: 403 });

const esMaquina = Boolean(claims.common_name) && !claims.sub;
if (esMaquina && request.method !== "POST") {
  return new Response("operacion no permitida a un cliente automatico", { status: 403 });
}
