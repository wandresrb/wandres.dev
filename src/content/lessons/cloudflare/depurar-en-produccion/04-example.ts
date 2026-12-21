// Genera un trace id al entrar y propágalo a cada subrequest
const traceId = request.headers.get("x-trace-id") ?? crypto.randomUUID();
const upstream = await fetch(destino, {
  headers: { "x-trace-id": traceId },
});
console.log({ evento: "subrequest", traceId, estado: upstream.status });
