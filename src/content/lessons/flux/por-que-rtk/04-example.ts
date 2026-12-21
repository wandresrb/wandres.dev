import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

const contadorSlice = createSlice({
  name: "contador",
  initialState: { valor: 0 },
  reducers: {
    incrementar: (estado) => {
      estado.valor += 1; // Immer convierte esta "mutacion" en algo inmutable
    },
    sumar: (estado, accion: PayloadAction<number>) => {
      estado.valor += accion.payload;
    },
  },
});

export const { incrementar, sumar } = contadorSlice.actions;
export default contadorSlice.reducer;
