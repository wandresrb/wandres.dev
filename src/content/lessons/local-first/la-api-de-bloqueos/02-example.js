const resultado = await navigator.locks.request('migracion-esquema', async (lock) => {
  // Aqui dentro, y solo aqui, el bloqueo es tuyo
  console.log(lock.name, lock.mode); // migracion-esquema exclusive
  return await migrarBaseDeDatos();
});
// Al salir de la funcion el bloqueo ya esta liberado
