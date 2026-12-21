const crearNota = action(async (form: FormData) => {
  "use server";
  const texto = String(form.get("texto") ?? "").trim();
  if (!texto) return { error: "El texto no puede estar vacío" }; // -> envio.result
  try {
    return await db.notas.crear({ texto });                      // -> envio.result
  } catch {
    throw new Error("No se pudo guardar, intenta de nuevo");     // -> envio.error
  }
}, "crearNota");
