// src/middleware/index.ts
import { createMiddleware } from "@solidjs/start/middleware";

export default createMiddleware({
  onRequest: (event) => {
    event.locals.inicio = Date.now();            // guarda para medir despues
  },
  onBeforeResponse: (event) => {
    const ms = Date.now() - event.locals.inicio; // lee lo que dejo onRequest
    event.response.headers.set("Server-Timing", `total;dur=${ms}`);
  },
});
