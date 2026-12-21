// src/lib/auth.ts
import { action, redirect } from "@solidjs/router";
import { usarSesion } from "./sesion";
import { verificarCredenciales } from "./db";

export const loginAction = action(async (formData: FormData) => {
  "use server";
  const email = String(formData.get("email"));
  const password = String(formData.get("password"));

  const user = await verificarCredenciales(email, password);
  if (!user) return new Error("Credenciales invalidas"); // el form lo muestra

  const sesion = await usarSesion();
  await sesion.update({ userId: user.id });   // acuna autoridad: siembra la sesion
  throw redirect("/panel");                   // exito: cambia de pagina
}, "login");

export const logoutAction = action(async () => {
  "use server";
  const sesion = await usarSesion();
  await sesion.clear();       // revoca la autoridad de este cliente
  throw redirect("/login");
}, "logout");
