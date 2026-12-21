import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

interface Todo { id: string; texto: string; hecho: boolean }

interface EstadoTodos {
  lista: Todo[];
  filtro: "todos" | "pendientes" | "hechos";
  seleccionado: string | null;
}

// anotar la constante evita el ensanchamiento de filtro y de seleccionado
const inicial: EstadoTodos = { lista: [], filtro: "todos", seleccionado: null };

const todosSlice = createSlice({
  name: "todos",
  initialState: inicial,
  reducers: {
    anadido: (estado, accion: PayloadAction<Todo>) => {
      estado.lista.push(accion.payload);
    },
    filtrado: (estado, accion: PayloadAction<EstadoTodos["filtro"]>) => {
      estado.filtro = accion.payload;
    },
    limpiado: (estado) => {
      estado.lista = [];
    },
  },
});
