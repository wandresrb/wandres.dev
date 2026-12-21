import { createSignal, onCleanup, type Accessor } from "solid-js";

function createMediaQuery(consulta: string): Accessor<boolean> {
  const mql = window.matchMedia(consulta);
  const [coincide, setCoincide] = createSignal(mql.matches); // signal interno = espejo
  const onChange = () => setCoincide(mql.matches);           // la fuente lo escribe
  mql.addEventListener("change", onChange);
  onCleanup(() => mql.removeEventListener("change", onChange)); // corta al morir el dueno
  return coincide;                                            // API: solo el getter
}
