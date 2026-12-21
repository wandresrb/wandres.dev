import { getRequestEvent } from "solid-js/web";
import { redirect } from "@solidjs/router";

export async function borrarTarea(id: string) {
  "use server";
  const usuario = getRequestEvent()?.locals.usuario;
  if (!usuario) throw redirect("/login");                 // sin sesion: fuera
  if (usuario.rol !== "admin") throw new HttpError(403, "Prohibido");
  return db.tareas.borrar(id);
}
