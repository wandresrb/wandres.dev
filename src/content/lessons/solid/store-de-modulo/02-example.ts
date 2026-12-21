// store/contador.ts
import { createSignal } from "solid-js";

const [cuenta, setCuenta] = createSignal(0);

export { cuenta };                                   // getter de solo lectura
export const incrementar = () => setCuenta((n) => n + 1);
export const reiniciar = () => setCuenta(0);
