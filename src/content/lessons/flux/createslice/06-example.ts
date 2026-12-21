import { createSlice, nanoid, type PayloadAction } from "@reduxjs/toolkit";

const todos = createSlice({
  name: "todos",
  initialState: { lista: [] as Todo[] },
  reducers: {
    anadido: {
      reducer: (estado, accion: PayloadAction<Todo>) => {
        estado.lista.push(accion.payload);
      },
      prepare: (texto: string) => ({
        payload: { id: nanoid(), texto, hecho: false },
      }),
    },
  },
  // responde a acciones externas, como un thunk de otro modulo
  extraReducers: (builder) => {
    builder.addCase(sincronizar.fulfilled, (estado, accion) => {
      estado.lista = accion.payload;
    });
  },
  // selectores colocados junto al slice, con el estado ya recortado a esta porcion
  selectors: {
    seleccionarPendientes: (estado) => estado.lista.filter((t) => !t.hecho),
  },
});

export const { anadido } = todos.actions;
export const { seleccionarPendientes } = todos.selectors;
