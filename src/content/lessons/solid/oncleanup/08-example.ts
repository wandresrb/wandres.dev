import { onCleanup } from "solid-js";

// primitiva reutilizable: se engancha al owner de quien la llame
function usarEvento(target, tipo, handler) {
  target.addEventListener(tipo, handler);
  onCleanup(() => target.removeEventListener(tipo, handler));
}
