const autenticada =
  request.headers.has("authorization") ||
  (request.headers.get("cookie") ?? "").includes("sesion=");

if (autenticada) {
  const privada = await servirPersonalizado(request, env);
  privada.headers.set("cache-control", "private, no-store");
  return privada; // ni match ni put: esta respuesta no se comparte
}
