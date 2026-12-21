import { createMutable } from "solid-js/store";

// Contexto 3: encapsulado. El proxy vive y muere dentro de esta funcion.
function crearReproductor() {
  const s = createMutable({ tiempo: 0, reproduciendo: false });

  // Se expone una superficie controlada, NO el proxy crudo
  return {
    get tiempo() { return s.tiempo; },
    get reproduciendo() { return s.reproduciendo; },
    play() { s.reproduciendo = true; },
    pause() { s.reproduciendo = false; },
    avanzar(dt: number) { s.tiempo += dt; },
  };
}
