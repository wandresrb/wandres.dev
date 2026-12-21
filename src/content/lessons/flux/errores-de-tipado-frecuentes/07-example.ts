// features/todos/todosSlice.ts
import { RootState } from "../../app/store"; // importacion de valor: cierra el ciclo
export const seleccionarTotal = (estado: RootState) => estado.todos.lista.length;

// arreglo minimo: que la importacion se borre al compilar
import type { RootState } from "../../app/store";
