import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface Todo { id: string; texto: string; hecho: boolean }

const todosSlice = createSlice({
  name: "todos",
  initialState: [] as Todo[],
  reducers: {
    anadido: (estado, accion: PayloadAction<Todo>) => {
      estado.push(accion.payload); // parece mutacion; Immer la hace inmutable
    },
    alternado: (estado, accion: PayloadAction<string>) => {
      const t = estado.find((x) => x.id === accion.payload);
      if (t) t.hecho = !t.hecho;
    },
  },
});

export const { anadido, alternado } = todosSlice.actions;
export default todosSlice.reducer;
