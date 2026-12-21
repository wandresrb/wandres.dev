import { createEffect, on, onCleanup } from "solid-js";

createEffect(on(consulta, (q) => {
  const ctrl = new AbortController();
  buscar(q, ctrl.signal).then(setResultados); // q capturado, sincrono
  onCleanup(() => ctrl.abort());              // cancela la peticion vieja
}));
