// Solid: el cuerpo corre una vez, count() siempre lee el valor actual
import { createSignal, onCleanup } from "solid-js";

function Timer() {
  const [count, setCount] = createSignal(0);
  const id = setInterval(() => setCount((c) => c + 1), 1000);
  onCleanup(() => clearInterval(id));
  return <p>{count()}</p>;
}
