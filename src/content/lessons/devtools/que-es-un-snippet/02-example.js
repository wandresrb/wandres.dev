// Patron base para cualquier snippet con estado
(() => {
  const CLAVE = '__miHerramienta';
  if (globalThis[CLAVE]) {
    globalThis[CLAVE]();
    delete globalThis[CLAVE];
    console.log('herramienta anterior desactivada');
    return;
  }

  // ---- instalacion ----
  const observador = new MutationObserver(ms => console.debug('mutaciones:', ms.length));
  observador.observe(document.body, { childList: true, subtree: true });

  // ---- funcion de limpieza ----
  globalThis[CLAVE] = () => observador.disconnect();
  console.log('herramienta activada; vuelve a ejecutar para desactivarla');
})();
