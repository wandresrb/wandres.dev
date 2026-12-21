import { createSignal, onCleanup, type Accessor } from "solid-js";
import type { Store } from "redux";

function desdeRedux<S>(store: Store<S>): Accessor<S> {
  const [estado, setEstado] = createSignal(store.getState());
  const baja = store.subscribe(() => setEstado(() => store.getState()));
  onCleanup(baja);
  return estado;
}
