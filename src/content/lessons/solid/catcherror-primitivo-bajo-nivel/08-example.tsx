import { catchError, createMemo, createSignal } from "solid-js";

function conError<T>(calc: () => T) {
  const [error, setError] = createSignal<Error>();
  const valor = createMemo(() =>
    catchError(
      () => { setError(undefined); return calc(); }, // limpia en cada intento
      (e) => setError(e as Error),                    // captura sin relanzar
    ),
  );
  return { valor, error };
}
