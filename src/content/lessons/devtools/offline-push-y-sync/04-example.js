// Registro desde la pagina cuando una accion no se puede completar ahora
async function encolarParaCuandoHayaRed(tarea) {
  await guardarEnIndexedDB('pendientes', tarea);   // persistir primero, siempre
  const registro = await navigator.serviceWorker.ready;
  if ('sync' in registro) {
    await registro.sync.register('enviar-pendientes');
    console.log('Encolado. Se enviara cuando haya conexion.');
  } else {
    console.log('Sin soporte de sincronizacion: se reintentara al volver a cargar.');
  }
}

// En el service worker
self.addEventListener('sync', (evento) => {
  if (evento.tag !== 'enviar-pendientes') return;
  evento.waitUntil((async () => {
    const pendientes = await leerTodo('pendientes');
    for (const t of pendientes) {
      try {
        const r = await fetch('/api/enviar', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(t.datos)
        });
        if (r.ok) await borrar('pendientes', t.id);
        else if (r.status < 500) await borrar('pendientes', t.id);   // no reintentar errores del cliente
      } catch {
        // Rechazar el evento hace que el navegador reintente mas tarde
        throw new Error('Sin red todavia');
      }
    }
  })());
});
