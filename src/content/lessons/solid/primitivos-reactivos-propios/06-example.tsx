import { createSignal, createEffect, onCleanup, type Accessor } from "solid-js";

function createMediaQuery(consulta: Accessor<string> | string): Accessor<boolean> {
  const leer = typeof consulta === "function" ? consulta : () => consulta;
  const [coincide, setCoincide] = createSignal(false);

  createEffect(() => {
    const mql = window.matchMedia(leer());        // re-lee si la consulta cambia
    setCoincide(mql.matches);
    const onChange = () => setCoincide(mql.matches);
    mql.addEventListener("change", onChange);
    onCleanup(() => mql.removeEventListener("change", onChange)); // corre en cada vuelta
  });

  return coincide;
}
