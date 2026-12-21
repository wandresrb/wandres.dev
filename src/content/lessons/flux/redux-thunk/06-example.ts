import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export const cargarUsuario = createAsyncThunk(
  "usuario/cargar",
  async (id: string, thunkAPI) => {
    const r = await fetch(`/api/usuarios/${id}`, { signal: thunkAPI.signal });
    if (!r.ok) return thunkAPI.rejectWithValue("no encontrado");
    return (await r.json()) as { nombre: string };
  },
);

const slice = createSlice({
  name: "usuario",
  initialState: { datos: null, estado: "inactivo" } as {
    datos: { nombre: string } | null;
    estado: "inactivo" | "cargando" | "listo" | "error";
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarUsuario.pending, (s) => void (s.estado = "cargando"))
      .addCase(cargarUsuario.fulfilled, (s, a) => {
        s.estado = "listo";
        s.datos = a.payload;
      })
      .addCase(cargarUsuario.rejected, (s) => void (s.estado = "error"));
  },
});
