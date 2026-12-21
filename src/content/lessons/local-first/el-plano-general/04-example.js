// Quien gana el bloqueo se convierte en el escritor de todo el origen
navigator.locks.request('base-lider', { mode: 'exclusive' }, async () => {
  const worker = new Worker('/datos.worker.js', { type: 'module' });
  await esperarListo(worker);
  atenderPeticionesDeSeguidoras(worker);   // proxy sobre el canal de difusion
  await new Promise(() => {});             // retener el liderazgo mientras viva
});
