// Registro con comprobacion de estado y observacion de las transiciones
async function registrarWorker(ruta = '/sw.js') {
  if (!('serviceWorker' in navigator)) return console.warn('No soportado.');

  const registro = await navigator.serviceWorker.register(ruta, { scope: '/' });
  console.log('Ambito:', registro.scope);

  const describir = () => console.table([{
    instalando: registro.installing?.state ?? '-',
    esperando: registro.waiting?.state ?? '-',
    activo: registro.active?.state ?? '-',
    controlaEstaPagina: !!navigator.serviceWorker.controller
  }]);
  describir();

  registro.addEventListener('updatefound', () => {
    const nuevo = registro.installing;
    console.log('Hay una version nueva instalandose.');
    nuevo.addEventListener('statechange', () => {
      console.log('  estado ->', nuevo.state);
      if (nuevo.state === 'installed' && navigator.serviceWorker.controller) {
        console.warn('Version nueva lista y esperando. El usuario sigue con la antigua.');
      }
      describir();
    });
  });

  navigator.serviceWorker.addEventListener('controllerchange', () => {
    console.log('El controlador ha cambiado. Ahora manda otra version.');
  });

  return registro;
}

// Inventario de todos los registros del origen
(async () => {
  if (!('serviceWorker' in navigator)) return;
  const registros = await navigator.serviceWorker.getRegistrations();
  console.table(registros.map(r => ({
    ambito: r.scope,
    instalando: r.installing?.state ?? '-',
    esperando: r.waiting?.state ?? '-',
    activo: r.active?.state ?? '-',
    script: r.active?.scriptURL?.split('/').pop() ?? '-'
  })));
  window.__registros = registros;
  console.log('Para eliminar todos: __registros.forEach(r => r.unregister())');
})();
