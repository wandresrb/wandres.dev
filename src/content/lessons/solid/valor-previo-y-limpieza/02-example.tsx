import { createSignal, createEffect } from "solid-js";

const [n, setN] = createSignal(0);

createEffect((anterior) => {
  const actual = n();
  if (anterior !== actual) {
    console.log(`cambio de ${anterior} a ${actual}`);
  }
  return actual; // se convierte en el `anterior` del proximo run
}, n());
