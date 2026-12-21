import { createSignal } from "solid-js";

const [count, setCount] = createSignal(0);

count();      // 0  -> leer es LLAMAR a la funcion
setCount(5);  // escribir un valor nuevo
count();      // 5
