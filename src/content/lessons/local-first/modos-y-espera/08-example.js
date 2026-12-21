// La pestana activa avisa de que necesita el recurso
async function operacionDelUsuario(fn) {
  return navigator.locks.request('prioridad', { mode: 'exclusive' }, async () => {
    return navigator.locks.request('datos', { mode: 'exclusive' }, fn);
  });
}

// La tarea de fondo trabaja a trozos y cede en cuanto alguien la reclama
async function compactarPorTramos(tramos) {
  for (const tramo of tramos) {
    const libre = await navigator.locks.request(
      'prioridad',
      { ifAvailable: true },
      async (lock) => lock !== null,
    );
    if (!libre) return 'CEDIDO';               // hay alguien delante: nos apartamos
    await navigator.locks.request('datos', { mode: 'exclusive' }, () => aplicar(tramo));
  }
  return 'COMPLETADO';
}
