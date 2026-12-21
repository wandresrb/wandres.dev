// El esqueleto de la eleccion de lider
navigator.locks.request('db-lider', { mode: 'exclusive' }, async () => {
  await arrancarWorkerDeDatos();   // solo el lider abre OPFS
  atenderPeticionesDeOtrasPestanas();
  await new Promise(() => {});     // retener el bloqueo mientras viva
});
