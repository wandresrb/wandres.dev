import { createRoot, createEffect, onCleanup } from "solid-js";

const dispose = createRoot((dispose) => {
  createEffect(() => sincronizar(fuente()));
  onCleanup(() => cerrarFuente());
  return dispose;
});

// al terminar, cierras el ambito a mano y todo se limpia:
dispose();
