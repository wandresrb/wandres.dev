import { onMount, onCleanup } from "solid-js";

function Reloj() {
  let etiqueta!: HTMLTimeElement;
  onMount(() => {
    const id = setInterval(() => {
      etiqueta.textContent = new Date().toLocaleTimeString();
    }, 1000);
    onCleanup(() => clearInterval(id));   // corre al desmontar
  });
  return <time ref={etiqueta} />;
}
