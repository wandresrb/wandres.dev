import { createEffect } from "solid-js";

const state = createMutable({ contador: 0 });

createEffect(() => {
  console.log("contador:", state.contador); // se suscribe al leer
});

state.contador = 1; // el efecto vuelve a correr: imprime 1
state.contador = 2; // corre otra vez: imprime 2
