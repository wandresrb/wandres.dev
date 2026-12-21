// Sin acotar: al crear un todo, TODAS las queries se revalidan
export const addTodo = action(async (texto: string) => {
  await fetch("/api/todos", { method: "POST", body: JSON.stringify({ texto }) });
  // ...sin mas, el router revalida getTodos, getUsuario, getFacturas...
}, "addTodo");
