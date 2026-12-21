function construirClave(request: Request): Request {
  const url = new URL(request.url);
  const idioma = request.headers.get("accept-language")?.slice(0, 2) ?? "es";

  const clave = new URL(url.origin + url.pathname);
  clave.searchParams.set("lang", idioma === "en" ? "en" : "es");

  return new Request(clave.toString(), request);
}

const cache = caches.default;
const clave = construirClave(request);
const acierto = await cache.match(clave);
