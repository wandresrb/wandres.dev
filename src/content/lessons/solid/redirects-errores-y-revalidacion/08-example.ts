import { action, json, reload } from "@solidjs/router";

// Retorna el dato y revalida solo la lista de notas
const crearNota = action(async (form: FormData) => {
  "use server";
  const nota = await db.notas.crear({ texto: String(form.get("texto") ?? "") });
  return json(nota, { revalidate: obtenerNotas.key });
}, "crearNota");

// No retorna datos: solo revalida las tareas de un proyecto concreto
const marcarHecha = action(async (proyecto: string, id: string) => {
  "use server";
  await db.tareas.completar(id);
  return reload({ revalidate: obtenerTareas.keyFor(proyecto) });
}, "marcarHecha");
