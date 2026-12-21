import { onCleanup } from "solid-js";

function seguirMedia(consulta, alCambiar) {
  const mq = window.matchMedia(consulta);
  mq.addEventListener("change", alCambiar);
  onCleanup(() => mq.removeEventListener("change", alCambiar));
}
