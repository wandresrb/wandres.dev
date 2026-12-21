import { createSignal } from "solid-js";

function Reloj() {
  const [t, setT] = createSignal(Date.now());
  setInterval(() => setT(Date.now()), 1000);   // FUGA: nadie lo detiene
  return <time>{t()}</time>;
}
