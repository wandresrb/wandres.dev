// data/tareas.ts  —  el archivo entero es de servidor
"use server";
import { getRequestEvent } from "solid-js/web";
import { redirect } from "@solidjs/router";

async function exigir(rol: "admin" | "editor") {
  const usuario = getRequestEvent()?.locals.usuario;
  if (!usuario) throw redirect("/login");                       // sin sesion
  if (usuario.rol !== rol && usuario.rol !== "admin") {
    throw new HttpError(403, "Prohibido");                      // sin permiso
  }
  return usuario;
}

export async function crearTarea(entrada: unknown) {
  const usuario = await exigir("editor");                       // autoriza
  const datos = NuevaTarea.parse(entrada);                      // valida
  return db.tareas.crear({ ...datos, autor: usuario.id });      // ejecuta
}
