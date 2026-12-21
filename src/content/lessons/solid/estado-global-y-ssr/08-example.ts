import { getRequestEvent } from "solid-js/web";

// En codigo de servidor: leer datos por peticion, nunca de un modulo compartido.
export function usuarioActual() {
  const evento = getRequestEvent();
  return evento?.locals.usuario ?? null;       // aislado por peticion
}
