import { createSlice } from "@reduxjs/toolkit";
import { cargarUsuario } from "./thunks";

interface Estado {
  usuario: Usuario | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
}
const inicial: Estado = { usuario: null, status: "idle", error: null };

const slice = createSlice({
  name: "usuario",
  initialState: inicial,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(cargarUsuario.pending, (e) => {
        e.status = "loading";
        e.error = null;
      })
      .addCase(cargarUsuario.fulfilled, (e, accion) => {
        e.status = "succeeded";
        e.usuario = accion.payload;
      })
      .addCase(cargarUsuario.rejected, (e, accion) => {
        e.status = "failed";
        e.error = (accion.payload as string) ?? accion.error.message ?? "error";
      });
  },
});
