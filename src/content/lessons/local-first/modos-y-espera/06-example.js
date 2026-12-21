// Rendirse: perfecto para trabajo opcional que otro ya podria estar haciendo
await navigator.locks.request('compactar', { ifAvailable: true }, async (lock) => {
  if (!lock) return;                 // ocupado: hoy no nos toca, y no pasa nada
  await compactar();
});

// Plazo: para cuando hay una interfaz esperando la respuesta
try {
  await navigator.locks.request(
    'migracion',
    { signal: AbortSignal.timeout(3000) },
    async () => aplicarMigracion(),
  );
} catch (e) {
  if (e.name === 'AbortError') mostrarAviso('La aplicacion esta ocupada. Reintenta.');
  else throw e;
}
