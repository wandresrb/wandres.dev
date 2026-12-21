// Llena la cuota para probar el comportamiento ante agotamiento
(async () => {
  const cache = await caches.open('prueba-de-cuota');
  const bloque = new Uint8Array(5 * 1024 * 1024);   // 5 MB por entrada
  let i = 0;
  try {
    while (i < 2000) {
      await cache.put('/relleno/' + i, new Response(bloque));
      i++;
      if (i % 20 === 0) {
        const e = await navigator.storage.estimate();
        console.log(i, 'bloques |', (e.usage / 1048576).toFixed(0), 'de',
          (e.quota / 1048576).toFixed(0), 'MB');
      }
    }
  } catch (e) {
    console.warn('Cuota agotada tras', i, 'bloques. Error:', e.name);
  }
  console.log('Ahora usa la aplicacion y observa que se rompe.');
  window.limpiarPruebaDeCuota = () => caches.delete('prueba-de-cuota')
    .then(() => console.log('Relleno eliminado.'));
})();
