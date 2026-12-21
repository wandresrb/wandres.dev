import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState, AppDispatch } from "./store";

export const createAppAsyncThunk = createAsyncThunk.withTypes<{
  state: RootState;
  dispatch: AppDispatch;
  rejectValue: ErrorApi;
}>();

// a partir de aqui cada thunk solo declara lo suyo
export const guardarPerfil = createAppAsyncThunk(
  "perfil/guardar",
  async (borrador: Borrador, { getState, rejectWithValue }) => {
    if (!getState().sesion.token) return rejectWithValue({ codigo: 401, mensaje: "sin sesion" });
    return await api.guardar(borrador);
  },
);
