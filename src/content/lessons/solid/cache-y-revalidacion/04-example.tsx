import { action, json } from "@solidjs/router";
import { getResenas } from "~/lib/productos";

export const publicarResena = action(async (form: FormData) => {
  "use server";
  const productoId = form.get("productoId") as string;
  await db.resena.create({ data: leer(form) });
  // recomputa solo las resenas de ESTE producto, nada mas
  return json({ ok: true }, { revalidate: getResenas.keyFor(productoId) });
}, "publicarResena");
