import { createStore } from "solid-js/store";

const [estado, setEstado] = createStore({
  items: [
    { id: 1, texto: "a", hecha: false },
    { id: 2, texto: "b", hecha: false },
  ],
});

estado.items[1].texto;   // "b" — hoja concreta
estado.items.length;      // 2 — la longitud también es reactiva
