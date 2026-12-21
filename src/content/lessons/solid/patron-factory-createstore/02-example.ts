// store/contador.ts
import { createRoot, createSignal, createMemo } from "solid-js";

export function createContadorStore() {
  return createRoot((dispose) => {
    const [cuenta, setCuenta] = createSignal(0);
    const doble = createMemo(() => cuenta() * 2);

    return {
      get cuenta() { return cuenta(); },      // getter: lectura reactiva
      get doble() { return doble(); },
      incrementar: () => setCuenta((n) => n + 1),
      reiniciar: () => setCuenta(0),
      dispose,
    };
  });
}
