import { createSlice } from "@reduxjs/toolkit";
import { anadido } from "../todos/todosSlice";

const estadisticas = createSlice({
  name: "estadisticas",
  initialState: { creados: 0, ultimoTexto: "" },
  reducers: {},
  extraReducers: (builder) => {
    // accion.payload llega tipado como Todo sin declararlo aqui
    builder.addCase(anadido, (estado, accion) => {
      estado.creados += 1;
      estado.ultimoTexto = accion.payload.texto;
    });
  },
});
