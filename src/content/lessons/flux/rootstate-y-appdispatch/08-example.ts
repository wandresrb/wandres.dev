import type { ThunkAction, UnknownAction } from "@reduxjs/toolkit";
import type { RootState } from "./store";

export type AppThunk<R = void> = ThunkAction<R, RootState, unknown, UnknownAction>;

// uso: dispatch y getState llegan tipados sin anotar nada mas
export const alternarSiHayPocos = (): AppThunk => (dispatch, getState) => {
  if (getState().todos.lista.length < 5) dispatch(limpiado());
};
