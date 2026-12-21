type Efecto = { type: "CALL"; fn: Function; args: unknown[] } | { type: "PUT"; accion: unknown };

async function interpretar(gen: Generator, dispatch: (a: unknown) => void) {
  let entrada: unknown;
  let error: unknown = null;
  while (true) {
    // gen.throw reinyecta el fallo del mundo dentro del try de la saga
    const paso = error ? gen.throw(error) : gen.next(entrada);
    error = null;
    if (paso.done) return paso.value;
    const efecto = paso.value as Efecto;
    try {
      if (efecto.type === "CALL") entrada = await efecto.fn(...efecto.args);
      else if (efecto.type === "PUT") entrada = dispatch(efecto.accion);
    } catch (e) {
      error = e; // se lo devolvemos a la saga en la proxima vuelta
    }
  }
}
