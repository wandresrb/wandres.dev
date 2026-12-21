// Diagnostico completo pegado en la consola de la maquina afectada
(async () => {
  const registros = await navigator.serviceWorker?.getRegistrations?.() ?? [];
  console.log('Service workers registrados:', registros.length);
  for (const r of registros) {
    console.table([{
      ambito: r.scope,
      script: r.active?.scriptURL ?? '-',
      activo: r.active?.state ?? '-',
      esperando: r.waiting?.state ?? '-',
      instalando: r.installing?.state ?? '-'
    }]);
  }
  console.log('Esta pagina esta controlada:', !!navigator.serviceWorker?.controller);

  const nombres = await caches.keys();
  console.log('Caches:', nombres);
  for (const n of nombres) {
    const c = await caches.open(n);
    const claves = await c.keys();
    const documentos = [];
    for (const k of claves.slice(0, 100)) {
      const res = await c.match(k);
      const ct = res?.headers.get('content-type') || '';
      if (ct.includes('text/html')) {
        documentos.push({
          cache: n,
          url: k.url.slice(-60),
          fecha: res.headers.get('date') || '(sin fecha)',
          edad: res.headers.get('age') || ''
        });
      }
    }
    if (documentos.length) {
      console.warn('Documentos HTML en cache: la causa mas probable del bloqueo');
      console.table(documentos);
    }
  }

  console.log('Forzar comprobacion de actualizacion:');
  for (const r of registros) {
    await r.update().then(
      () => console.log('  update() completado para', r.scope),
      e => console.warn('  update() fallo:', e.message)
    );
  }
})();
