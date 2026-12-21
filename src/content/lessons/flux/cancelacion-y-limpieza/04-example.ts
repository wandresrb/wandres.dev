import { CANCEL } from "redux-saga";

export function getUsuario(id: string) {
  const control = new AbortController();
  const promesa = fetch(`/api/usuarios/${id}`, { signal: control.signal })
    .then((r) => r.json());
  // El middleware llamara a esto si cancela el efecto que espera la promesa.
  (promesa as any)[CANCEL] = () => control.abort();
  return promesa;
}
