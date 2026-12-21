import { action } from "@solidjs/router";

const crearNota = action(async (form: FormData) => {
  "use server";
  const texto = String(form.get("texto") ?? "");
  if (!texto.trim()) throw new Error("La nota está vacía");
  await db.notas.crear({ texto });
}, "crearNota");
