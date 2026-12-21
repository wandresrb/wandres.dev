import type { ThunkAction, UnknownAction } from "@reduxjs/toolkit";
import type { RootState } from "./store";

export const cargarUsuario =
  (id: string): ThunkAction<Promise<void>, RootState, unknown, UnknownAction> =>
  async (dispatch, getState) => {
    if (getState().usuario.datos?.id === id) return; // ya lo tenemos, no repitas
    dispatch({ type: "usuario/cargando" });
    try {
      const r = await fetch(`/api/usuarios/${id}`);
      dispatch({ type: "usuario/exito", payload: await r.json() });
    } catch (e) {
      dispatch({ type: "usuario/error", payload: String(e) });
    }
  };
