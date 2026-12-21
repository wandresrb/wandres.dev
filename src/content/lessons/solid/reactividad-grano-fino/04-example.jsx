import { createSignal, createEffect } from "solid-js";

const [detallado, setDetallado] = createSignal(true);
const [valor, setValor] = createSignal(10);

// Cuando detallado() es false, el efecto deja de depender de valor().
createEffect(() => {
  if (detallado()) console.log("detalle:", valor());
  else console.log("resumen");
});
