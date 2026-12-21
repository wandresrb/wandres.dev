// store/derivado.ts  —  ESTO AVISA EN DESARROLLO
import { createSignal, createMemo } from "solid-js";

const [precio, setPrecio] = createSignal(100);

// createMemo en el modulo: sin owner, nunca se dispone -> advertencia
const conIva = createMemo(() => precio() * 1.21);
