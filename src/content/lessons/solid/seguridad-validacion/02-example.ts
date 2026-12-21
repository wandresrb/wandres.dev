import { z } from "zod";

const NuevaTarea = z.object({
  texto: z.string().min(1).max(280),
  prioridad: z.enum(["baja", "alta"]).default("baja"),
});

export async function crearTarea(entrada: unknown) {
  "use server";
  const datos = NuevaTarea.parse(entrada);   // lanza si la forma no encaja
  return db.tareas.crear(datos);             // datos ya es confiable y tipado
}
