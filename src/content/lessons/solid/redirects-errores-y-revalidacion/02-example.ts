import { action, redirect } from "@solidjs/router";

const iniciarSesion = action(async (form: FormData) => {
  "use server";
  const email = String(form.get("email") ?? "");
  const clave = String(form.get("clave") ?? "");

  const usuario = await autenticar(email, clave);
  if (!usuario) return { error: "Credenciales inválidas" }; // se queda y corrige
  await crearSesion(usuario);

  throw redirect("/panel");                                  // corta y navega
}, "iniciarSesion");
