// store/contador.ts
import { createSignal } from "solid-js";

const [count, setCount] = createSignal(0);

export { count };                                  // lectura publica
export const incrementar = () => setCount(c => c + 1);
export const reiniciar = () => setCount(0);
