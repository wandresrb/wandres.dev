// Sincronizacion de estado entre pestañas del mismo origen
window.addEventListener('storage', (e) => {
  if (e.key === null) {
    console.log('Otra pestaña vacio el almacen entero');
    return;
  }
  console.log('Cambio externo en', e.key);
  console.log('  antes:', e.oldValue);
  console.log('  ahora:', e.newValue);
  console.log('  origen del cambio:', e.url);

  if (e.key === 'sesion' && e.newValue === null) {
    console.warn('Sesion cerrada en otra pestaña: hay que reaccionar aqui tambien');
  }
});

// Para comunicacion entre pestañas sin persistencia, hay una API mejor
const canal = new BroadcastChannel('mi-aplicacion');
canal.onmessage = (e) => console.log('Mensaje de otra pestaña:', e.data);
canal.postMessage({ tipo: 'ping', cuando: Date.now() });
