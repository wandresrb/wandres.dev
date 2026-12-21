import { onCleanup } from "solid-js";

// Canario casero: avisa cuando una vista se limpia, y cuanto tardo.
function vigilarDesmontaje(nombre: string) {
  const t0 = performance.now();
  onCleanup(() => {
    console.debug(`${nombre} desmontada tras ${performance.now() - t0}ms`);
  });
}
