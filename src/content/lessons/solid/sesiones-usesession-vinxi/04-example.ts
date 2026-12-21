// src/lib/sesion.ts (continuacion)
export async function usuarioActual() {
  "use server";
  const sesion = await usarSesion();
  return sesion.data.userId ?? null;   // lectura
}

export async function anotarUsuario(userId: string) {
  "use server";
  const sesion = await usarSesion();
  await sesion.update({ userId });      // reescribe y re-sella la cookie
}

export async function olvidarSesion() {
  "use server";
  const sesion = await usarSesion();
  await sesion.clear();                 // vacia y caduca la cookie
}
