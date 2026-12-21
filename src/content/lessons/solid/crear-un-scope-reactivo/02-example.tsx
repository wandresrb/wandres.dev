import { createRoot, createSignal, createEffect } from "solid-js";

const api = createRoot((dispose) => {
  const [count, setCount] = createSignal(0);

  createEffect(() => console.log("count:", count()));

  // El valor de retorno es lo que createRoot entrega hacia fuera.
  return { count, setCount, dispose };
});

api.setCount(1); // el efecto sigue vivo y reacciona: "count: 1"
api.dispose();   // se cierra el ambito: el efecto muere
api.setCount(2); // silencio; el signal existe, pero ya nadie lo observa
