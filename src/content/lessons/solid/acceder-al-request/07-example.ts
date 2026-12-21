export async function panelAdmin() {
  "use server";
  const usuario = getRequestEvent()?.locals.usuario;   // tipado, puesto por el middleware
  // ...decidir en funcion del usuario
}
