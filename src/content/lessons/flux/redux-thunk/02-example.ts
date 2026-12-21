import type { Dispatch } from "@reduxjs/toolkit";

// El middleware thunk, entero: si la accion es una funcion, la ejecuta.
const thunk =
  ({ dispatch, getState }: { dispatch: Dispatch; getState: () => unknown }) =>
  (next: Dispatch) =>
  (action: unknown) =>
    typeof action === "function"
      ? action(dispatch, getState) // es un thunk: lo corremos y devolvemos su retorno
      : next(action); // es un objeto plano: sigue por la cadena
