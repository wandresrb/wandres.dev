self.addEventListener('fetch', (evento) => {
  const url = new URL(evento.request.url);

  // Todo lo que no sea GET del propio origen se deja pasar sin tocar.
  if (evento.request.method !== 'GET') return;
  if (url.origin !== self.location.origin) return;

  evento.respondWith(enrutar(evento.request, url));
});
