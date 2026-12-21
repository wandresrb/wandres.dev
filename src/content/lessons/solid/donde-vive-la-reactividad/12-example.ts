import { createEffect, on, untrack } from "solid-js";

// dependencias explicitas: solo reacciona a modo, no a lo que lea dentro
createEffect(on(modo, (m) => console.log("modo cambio a", m), { defer: true }));

createEffect(() => {
  const actual = x();               // se suscribe a x
  const cfg = untrack(() => y());   // lee y SIN suscribirse
  console.log(actual, cfg);
});
