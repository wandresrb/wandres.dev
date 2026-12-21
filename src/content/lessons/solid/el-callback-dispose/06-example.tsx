import { createRoot, createMemo } from "solid-js";

// Evaluar una derivacion una vez y desmontarla al instante.
function evaluarUnaVez<T>(fn: () => T): T {
  return createRoot((dispose) => {
    const valor = createMemo(fn)();
    dispose(); // el memo no sobrevive a la lectura
    return valor;
  });
}
