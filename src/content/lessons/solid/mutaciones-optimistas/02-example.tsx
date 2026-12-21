// data/todos.ts
import { action, query } from "@solidjs/router";

export const getTodos = query(async () => {
  return (await (await fetch("/api/todos")).json()) as Todo[];
}, "todos");

export const addTodo = action(async (texto: string) => {
  const res = await fetch("/api/todos", {
    method: "POST",
    body: JSON.stringify({ texto }),
  });
  if (!res.ok) throw new Error("no se pudo crear");
  return (await res.json()) as Todo;
}, "addTodo");
