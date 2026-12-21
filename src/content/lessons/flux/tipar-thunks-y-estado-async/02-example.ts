import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState, AppDispatch } from "../../app/store";

interface Usuario { id: string; nombre: string }
interface ErrorApi { codigo: number; mensaje: string }

export const cargarUsuario = createAsyncThunk<
  Usuario,                                   // lo que resuelve
  string,                                    // el argumento
  { state: RootState; dispatch: AppDispatch; rejectValue: ErrorApi }
>("usuario/cargar", async (id, thunkAPI) => {
  // getState conoce la forma del estado porque la declaramos arriba
  const token = thunkAPI.getState().sesion.token;
  const res = await fetch(`/api/usuarios/${id}`, { signal: thunkAPI.signal });
  if (!res.ok) {
    return thunkAPI.rejectWithValue({ codigo: res.status, mensaje: "fallo" });
  }
  return (await res.json()) as Usuario;
});
