import { createSignal, onCleanup } from "solid-js";

function desdeZustand<S, U>(store: StoreApi<S>, selector: (s: S) => U) {
  const [porcion, setPorcion] = createSignal(selector(store.getState()));
  const baja = store.subscribe((s) => setPorcion(() => selector(s)));
  onCleanup(baja);
  return porcion; // solo notifica cuando cambia la porcion seleccionada
}
