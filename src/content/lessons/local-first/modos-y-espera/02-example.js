// Muchas pestanas pueden estar aqui dentro a la vez
export function leerIndice() {
  return navigator.locks.request('indice-v1', { mode: 'shared' }, async () => {
    return await cargarDesdeAlmacenamiento();
  });
}

// Esta espera a que no quede ningun lector dentro
export function reconstruirIndice() {
  return navigator.locks.request('indice-v1', { mode: 'exclusive' }, async () => {
    await borrarIndice();
    await regenerarIndice();
  });
}
