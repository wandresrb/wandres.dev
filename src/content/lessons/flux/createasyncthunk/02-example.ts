import { createAsyncThunk } from "@reduxjs/toolkit";

interface Usuario { id: string; nombre: string }

export const cargarUsuario = createAsyncThunk(
  "usuario/cargar",
  async (id: string, thunkAPI) => {
    const res = await fetch(`/api/usuarios/${id}`, { signal: thunkAPI.signal });
    if (!res.ok) return thunkAPI.rejectWithValue("no encontrado");
    return (await res.json()) as Usuario; // esto viaja en fulfilled.payload
  },
);
