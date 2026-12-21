import { createSignal, createEffect, untrack } from "solid-js";

const [a, setA] = createSignal(0);
const [b, setB] = createSignal(0);

createEffect(() => {
  const dep = a();                 // dependencia: vuelve a correr al cambiar a
  const foto = untrack(() => b()); // lectura inerte: b no crea dependencia
  console.log(dep, foto);
});
