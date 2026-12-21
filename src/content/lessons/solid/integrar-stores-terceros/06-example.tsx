import { createStore, reconcile } from "solid-js/store";
import { onCleanup } from "solid-js";

function espejoDeStore<S extends object>(externo: {
  getState: () => S;
  subscribe: (fn: () => void) => () => void;
}) {
  const [estado, setEstado] = createStore<S>(externo.getState());
  const baja = externo.subscribe(() =>
    setEstado(reconcile(externo.getState())),   // difunde solo lo que cambio
  );
  onCleanup(baja);
  return estado; // un proxy de store con lecturas granulares
}
