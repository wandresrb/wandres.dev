import { createEffect, onCleanup } from "solid-js";

createEffect(() => {
  const ctrl = new AbortController();
  fetch(`/api/${id()}`, { signal: ctrl.signal })
    .then((r) => r.json())
    .then(aplicar)
    .catch(ignorarAbortadas);

  onCleanup(() => ctrl.abort());   // cancela la peticion vieja al cambiar id
});
