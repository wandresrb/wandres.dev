// En el service worker: manejador completo de una notificacion entrante
self.addEventListener('push', (evento) => {
  // La carga puede no ser JSON: el boton del panel envia texto plano
  let datos = { titulo: 'Novedad', cuerpo: 'Tienes algo nuevo', url: '/' };
  if (evento.data) {
    try { datos = { ...datos, ...evento.data.json() }; }
    catch { datos.cuerpo = evento.data.text(); }
  }

  evento.waitUntil(
    self.registration.showNotification(datos.titulo, {
      body: datos.cuerpo,
      icon: '/icono-192.png',
      badge: '/insignia-72.png',
      tag: datos.tag || 'general',          // agrupa y sustituye las del mismo tag
      renotify: false,
      data: { url: datos.url },             // lo que leera el manejador del clic
      actions: [
        { action: 'abrir', title: 'Abrir' },
        { action: 'descartar', title: 'Descartar' }
      ]
    })
  );
});

self.addEventListener('notificationclick', (evento) => {
  evento.notification.close();
  if (evento.action === 'descartar') return;

  const destino = evento.notification.data?.url || '/';
  evento.waitUntil((async () => {
    const clientes = await self.clients.matchAll({
      type: 'window', includeUncontrolled: true
    });
    // Si ya hay una pestaña del sitio abierta, enfocarla en lugar de abrir otra
    for (const c of clientes) {
      if (new URL(c.url).origin === self.location.origin) {
        await c.focus();
        if ('navigate' in c) await c.navigate(destino);
        return;
      }
    }
    await self.clients.openWindow(destino);
  })());
});
