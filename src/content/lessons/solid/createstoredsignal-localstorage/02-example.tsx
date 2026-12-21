import { createSignal, onCleanup, type Signal, type Setter } from "solid-js";

function createStoredSignal<T>(
  clave: string,
  inicial: T,
  serde = { parse: JSON.parse, stringify: JSON.stringify },
): Signal<T> {
  const previo =
    typeof localStorage !== "undefined" ? localStorage.getItem(clave) : null;

  const [valor, setValor] = createSignal<T>(
    previo !== null ? (serde.parse(previo) as T) : inicial,
  );
  // ... el setter y la sincronizacion van aqui ...
  return [valor, setValor];
}
