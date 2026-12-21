import { createStore, reconcile } from "solid-js/store";

const [state, setState] = createStore({ todos: [] as Todo[] });

const frescos = await cargarTodos();
setState("todos", reconcile(frescos, { key: "id" }));
// compara por id, parchea solo las filas que cambiaron y conserva el resto intacto
