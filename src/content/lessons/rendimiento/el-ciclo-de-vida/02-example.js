// El registro correcto para produccion.
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js', {
      scope: '/',
      // Ni el script ni sus importScripts salen de la cache HTTP
      // cuando se comprueba si hay version nueva.
      updateViaCache: 'none',
    });
  });
}
