import { createResource, createEffect } from "solid-js";
import { createStore, reconcile } from "solid-js/store";

const [data] = createResource(fuente, cargarTodos);
const [store, setStore] = createStore<{ todos: Todo[] }>({ todos: [] });

createEffect(() => {
  const d = data();
  if (d) setStore("todos", reconcile(d.todos, { key: "id" }));
});
