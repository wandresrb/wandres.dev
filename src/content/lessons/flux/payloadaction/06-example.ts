import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

const slice = createSlice({
  name: "todos",
  initialState: inicial,
  reducers: {
    anadido: {
      // prepare recibe lo que pasa quien despacha y arma el payload
      prepare: (texto: string) => ({
        payload: { id: nanoid(), texto, hecho: false },
        meta: { creadoEn: Date.now() },
      }),
      // el tipo del payload debe coincidir con lo que prepare devuelve
      reducer: (estado, accion: PayloadAction<Todo, string, { creadoEn: number }>) => {
        estado.lista.push(accion.payload);
      },
    },
  },
});
