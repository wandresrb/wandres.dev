// Hay algun service worker mandando aqui
navigator.serviceWorker?.getRegistrations().then(rs => {
  if (!rs.length) return console.log('no hay service workers registrados');
  console.table(rs.map(r => ({
    ambito: r.scope,
    activo: r.active?.scriptURL ?? '',
    esperando: r.waiting?.scriptURL ?? '',
    instalando: r.installing?.scriptURL ?? ''
  })));
  console.log('para quitarlos: navigator.serviceWorker.getRegistrations().then(rs => rs.forEach(r => r.unregister()))');
});
