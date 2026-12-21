import { createMiddleware } from "@solidjs/start/middleware";
import type { FetchEvent } from "@solidjs/start/server";

function sello(event: FetchEvent) {
  event.locals.inicio = Date.now();
}
function contexto(event: FetchEvent) {
  // depende de nada previo; poblara event.locals.user en el nivel de auth
}

export default createMiddleware({
  onRequest: [sello, contexto], // corren en este orden
});
