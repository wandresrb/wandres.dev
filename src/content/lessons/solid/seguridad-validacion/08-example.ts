import { json, redirect } from "@solidjs/router";

export async function exportar() {
  "use server";
  const evento = getRequestEvent();
  if (!evento?.locals.usuario) throw redirect("/login");
  return json({ url: await generarInforme() }, { headers: { "cache-control": "no-store" } });
}
