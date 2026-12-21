// Pestana A, worker de datos
const h = await fichero.createSyncAccessHandle(); // OK, bloqueo tomado

// Pestana B, su propio worker, mismo origen, mismo fichero
try {
  const h2 = await fichero.createSyncAccessHandle();
} catch (e) {
  console.error(e.name); // NoModificationAllowedError
}
