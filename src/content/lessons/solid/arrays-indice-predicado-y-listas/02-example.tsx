import { createStore } from "solid-js/store";

const [estado, setEstado] = createStore({
  tareas: [
    { id: 1, texto: "leer", hecha: false },
    { id: 2, texto: "escribir", hecha: false },
  ],
});

setEstado("tareas", 0, "hecha", true);          // elemento 0, campo hecha
setEstado("tareas", 1, "texto", (t) => t + "!"); // actualizador en la hoja
