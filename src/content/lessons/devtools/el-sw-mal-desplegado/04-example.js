// Recuperacion completa. Esto es lo que deberia estar en una ruta interna.
(async () => {
  const registros = await navigator.serviceWorker.getRegistrations();
  await Promise.all(registros.map(r => r.unregister()));
  const nombres = await caches.keys();
  await Promise.all(nombres.map(n => caches.delete(n)));
  console.log('Dados de baja', registros.length, 'workers y eliminadas', nombres.length, 'caches.');
  console.log('Recargando...');
  location.reload();
})();
