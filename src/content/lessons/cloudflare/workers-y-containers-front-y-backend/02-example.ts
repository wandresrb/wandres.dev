import { Container, getContainer } from "@cloudflare/containers";

export class PdfContainer extends Container {
  defaultPort = 8080;
  sleepAfter = "5m";
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    // 1. El front barato hace todo lo que un isolate puede hacer
    const usuario = await autenticar(request, env);
    if (!usuario) return new Response("No autorizado", { status: 401 });

    const cacheada = await caches.default.match(request);
    if (cacheada) return cacheada;   // ni despertamos el contenedor

    // 2. Solo el trabajo irreducible baja al backend pesado
    const instancia = getContainer(env.PDF, usuario.tenantId);
    const respuesta = await instancia.fetch(request);

    // 3. El front vuelve a mandar: cachea la salida cara
    if (respuesta.ok) {
      await caches.default.put(request, respuesta.clone());
    }
    return respuesta;
  },
};
