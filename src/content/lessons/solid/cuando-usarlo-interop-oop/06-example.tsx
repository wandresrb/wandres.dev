import { createStore, produce } from "solid-js/store";

const [store, setStore] = createStore({ items: [] as string[], contador: 0 });

// Ergonomia imperativa DENTRO, escritura canalizada FUERA
setStore(produce((s) => {
  s.items.push("a");   // se lee y escribe como un mutable
  s.contador++;        // pero todo ocurre dentro de setStore
}));
