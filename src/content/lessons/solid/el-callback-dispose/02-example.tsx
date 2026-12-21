import { createRoot, createEffect, onCleanup } from "solid-js";

const dispose = createRoot((d) => {
  createEffect(() => {
    const id = setInterval(() => console.log("tick"), 1000);
    onCleanup(() => clearInterval(id)); // se ejecutara al disponer
  });
  return d;
});

// ...mas tarde, cuando ya no lo necesitas:
dispose(); // corre el onCleanup: el intervalo se detiene, el efecto muere
