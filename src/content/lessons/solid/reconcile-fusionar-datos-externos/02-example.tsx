import { createStore } from "solid-js/store";

const [state, setState] = createStore({ todos: [] as Todo[] });

// Tras revalidar: reemplazo directo del array
setState("todos", await cargarTodos()); // array nuevo, objetos nuevos en cada índice
