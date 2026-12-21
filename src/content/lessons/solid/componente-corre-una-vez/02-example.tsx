import { createSignal } from "solid-js";

function Contador() {
  console.log("cuerpo ejecutado"); // se imprime UNA sola vez
  const [n, setN] = createSignal(0);

  return <button onClick={() => setN(n() + 1)}>{n()}</button>;
}
