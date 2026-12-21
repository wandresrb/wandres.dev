import { action, json } from "@solidjs/router";
import { getTodos } from "~/data/todos";

export const addTodo = action(async (texto: string) => {
  const nuevo = await crearEnServidor(texto);
  return json(nuevo, { revalidate: getTodos.key }); // solo la lista de todos
}, "addTodo");
