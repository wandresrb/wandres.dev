import { createAsyncThunk } from "@reduxjs/toolkit";
import type { RootState } from "./store";

export const cargarUsuario = createAsyncThunk<
  Usuario,                                   // tipo del valor en fulfilled
  string,                                    // tipo del argumento
  { state: RootState; rejectValue: string }  // tipos de thunkAPI
>(
  "usuario/cargar",
  async (id, { rejectWithValue, signal }) => {
    const res = await fetch(`/api/usuarios/${id}`, { signal });
    if (!res.ok) return rejectWithValue("no encontrado");
    return (await res.json()) as Usuario;
  },
  {
    condition: (id, { getState }) => {
      // no relances si esa carga ya esta en curso
      return getState().usuario.status !== "loading";
    },
  },
);
