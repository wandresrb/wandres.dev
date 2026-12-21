// La fuente es intercambiable porque la comprobacion la hace el receptor
async function obtener(nombre, fuentes) {
  for (const fuente of fuentes) {          // orden arbitrario, sin jerarquia
    const bytes = await fuente.pedir(nombre);
    if (await hash(bytes) === nombre) return bytes;
    fuente.penalizar();                    // mintio: baja su prioridad
  }
  throw new Error('nadie tiene ese bloque');
}
