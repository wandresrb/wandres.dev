import { createSignal, createEffect, on } from "solid-js";

const [a, setA] = createSignal(0);
const [b, setB] = createSignal(0);

createEffect(
  on(a, (valorA) => {
    console.log("reacciona a A:", valorA, "y lee B:", b()); // b NO es dependencia
  })
);
