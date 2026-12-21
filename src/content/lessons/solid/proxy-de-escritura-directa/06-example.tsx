// createStore: escritura canalizada por setStore
import { createStore } from "solid-js/store";
const [store, setStore] = createStore({ contador: 0 });
setStore("contador", 1);          // unica via legitima
// store.contador = 1;            // en dev, Solid advierte: no rastreado

// createMutable: escritura libre sobre el proxy
import { createMutable } from "solid-js/store";
const mut = createMutable({ contador: 0 });
mut.contador = 1;                 // esta ES la via
