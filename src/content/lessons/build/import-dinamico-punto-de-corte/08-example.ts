// Reintenta un import() con un respiro creciente entre intentos
async function importarConReintento(cargar, intentos = 3) {
  try {
    return await cargar();
  } catch (e) {
    if (intentos <= 1) throw e;
    await new Promise((r) => setTimeout(r, 400));
    return importarConReintento(cargar, intentos - 1);
  }
}
