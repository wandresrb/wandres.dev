import { createStore } from "solid-js/store";

const [estado, setEstado] = createStore({ contador: 0, abierto: false });

setEstado("contador", (c) => c + 1);   // incrementa leyendo el previo
setEstado("abierto", (o) => !o);       // alterna la bandera
