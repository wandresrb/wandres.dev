// Comprueba el contexto real que ve la pagina en el dispositivo
(() => {
  console.table([{
    origen: location.origin,
    protocolo: location.protocol,
    contextoSeguro: window.isSecureContext,
    aislamientoOrigen: window.crossOriginIsolated,
    cookiesLegibles: document.cookie ? document.cookie.split('; ').length : 0,
    serviceWorker: 'serviceWorker' in navigator,
    almacenamiento: (() => { try { localStorage.setItem('_p', '1'); localStorage.removeItem('_p'); return 'disponible'; } catch { return 'bloqueado'; } })()
  }]);

  // Comprueba a donde van realmente las llamadas de la aplicacion
  const originalFetch = window.fetch;
  const destinos = new Map();
  window.fetch = function (recurso, ...resto) {
    const url = typeof recurso === 'string' ? recurso : recurso.url;
    try {
      const o = new URL(url, location.href).origin;
      destinos.set(o, (destinos.get(o) || 0) + 1);
      if (o !== location.origin) console.warn('Peticion a otro origen:', o, url.slice(0, 70));
    } catch {}
    return originalFetch.call(this, recurso, ...resto);
  };

  window.destinosDeRed = () => {
    console.table([...destinos].map(([origen, veces]) => ({
      origen, veces, esPropio: origen === location.origin
    })));
    return destinos;
  };
  window.restaurarFetch = () => { window.fetch = originalFetch; };

  console.log('Usa la aplicacion y ejecuta destinosDeRed() para ver a donde va todo.');
})();
