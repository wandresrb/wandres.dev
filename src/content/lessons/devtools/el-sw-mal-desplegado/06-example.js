// Dentro del service worker: interruptor de emergencia remoto
const VERSION = '2026.08.06-1';

async function comprobarInterruptor() {
  try {
    const r = await fetch('/sw-control.json', { cache: 'no-store' });
    if (!r.ok) return;
    const control = await r.json();
    if (control.desactivarWorker === true ||
        (control.versionMinima && control.versionMinima > VERSION)) {
      console.warn('[sw] Interruptor activado. Desregistrando y limpiando.');
      const nombres = await caches.keys();
      await Promise.all(nombres.map(n => caches.delete(n)));
      await self.registration.unregister();
      const clientes = await self.clients.matchAll({ type: 'window' });
      clientes.forEach(c => c.navigate(c.url));   // recarga a todos
    }
  } catch { /* sin red: se reintentara */ }
}

self.addEventListener('activate', (e) => e.waitUntil(comprobarInterruptor()));
self.addEventListener('fetch', (e) => {
  if (e.request.mode === 'navigate') comprobarInterruptor();   // sin bloquear la respuesta
});
