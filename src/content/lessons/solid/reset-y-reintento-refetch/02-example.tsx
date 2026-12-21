let intentos = 0;
async function cargarConRedInestable() {
  if (intentos++ < 2) throw new Error("fallo transitorio"); // falla dos veces
  return await pedirDatos();                                // a la tercera, va
}
