type DatosNota = { texto: string; etiquetas: string[] };

function parsearNota(form: FormData): { datos?: DatosNota; error?: string } {
  const texto = String(form.get("texto") ?? "").trim();
  const etiquetas = form.getAll("etiquetas").map(String).filter(Boolean);
  if (texto.length < 3) return { error: "El texto es demasiado corto" };
  if (etiquetas.length > 5) return { error: "Como maximo cinco etiquetas" };
  return { datos: { texto, etiquetas } };
}

const crearNota = action(async (form: FormData) => {
  "use server";
  const { datos, error } = parsearNota(form);
  if (error) return { error };            // desenlace esperado, cae en result
  await db.notas.crear(datos!);
}, "crearNota");
