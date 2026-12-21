import { createSignal, onMount, onCleanup } from "solid-js";

function Reloj() {
  const [hora, setHora] = createSignal(new Date());

  onMount(() => {
    const id = setInterval(() => setHora(new Date()), 1000);
    onCleanup(() => clearInterval(id)); // corre al desmontar
  });

  return <time>{hora().toLocaleTimeString()}</time>;
}
