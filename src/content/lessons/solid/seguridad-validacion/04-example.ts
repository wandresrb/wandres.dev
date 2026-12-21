export async function crearDesdeFormulario(form: FormData) {
  "use server";
  const datos = NuevaTarea.parse({
    texto: form.get("texto"),
    prioridad: form.get("prioridad"),
  });
  return db.tareas.crear(datos);
}
