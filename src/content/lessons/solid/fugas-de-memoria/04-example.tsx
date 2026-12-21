import { createSignal, onCleanup } from "solid-js";

function Reloj() {
  const [t, setT] = createSignal(Date.now());
  const id = setInterval(() => setT(Date.now()), 1000);
  onCleanup(() => clearInterval(id));          // atado al owner del componente
  return <time>{t()}</time>;
}
