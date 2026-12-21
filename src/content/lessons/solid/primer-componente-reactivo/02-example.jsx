import { createSignal } from "solid-js";

function Contador() {
  const [count, setCount] = createSignal(0);

  return (
    <button onClick={() => setCount(count() + 1)}>
      Has pulsado {count()} veces
    </button>
  );
}
