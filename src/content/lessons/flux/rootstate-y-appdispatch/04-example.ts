import type { RootState } from "../../app/store";

// el parametro se declara; el retorno se deduce del cuerpo
export const seleccionarPendientes = (estado: RootState) =>
  estado.todos.lista.filter((t) => !t.hecho);

export const seleccionarTotal = (estado: RootState) => estado.todos.lista.length;

// si el slice cambia de forma, estas dos lineas dejan de compilar a la vez
