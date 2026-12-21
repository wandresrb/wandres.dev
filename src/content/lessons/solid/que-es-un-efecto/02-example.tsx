import { createSignal, createEffect } from "solid-js";

function Contador() {
  const [n, setN] = createSignal(0);

  createEffect(() => {
    console.log("n vale", n());
  });

  return <button onClick={() => setN(n() + 1)}>{n()}</button>;
}
