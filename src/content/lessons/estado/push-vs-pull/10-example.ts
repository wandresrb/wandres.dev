import { on } from "node:events";

// el bucle no adelanta hasta terminar cada vuelta: pull sobre una fuente push
for await (const [payload] of on(emisor, "cambio")) {
  await procesarLento(payload);
}
