import { createStore, reconcile } from "solid-js/store";

const [estado, setEstado] = createStore({ tareas: [] as Tarea[] });

async function revalidar() {
  const frescas = await fetch("/api/tareas").then((r) => r.json());
  // Fusiona por id: filas sin cambios conservan su identidad y no remontan
  setEstado("tareas", reconcile(frescas, { key: "id" }));
}
