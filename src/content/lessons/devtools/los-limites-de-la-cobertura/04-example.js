// Instrumentacion para confirmar codigo muerto en produccion antes de borrarlo
const marcadorDeUso = (() => {
  const yaAvisados = new Set();
  return function marcarUso(etiqueta, extra = {}) {
    if (yaAvisados.has(etiqueta)) return;   // una vez por sesion basta
    yaAvisados.add(etiqueta);
    const carga = JSON.stringify({
      etiqueta,
      ruta: location.pathname,
      version: window.__VERSION_APP ?? null,
      cuando: Date.now(),
      pila: new Error().stack?.split('\n').slice(1, 4).join(' | '),
      ...extra
    });
    navigator.sendBeacon?.('/telemetria/uso-de-codigo', carga);
    if (location.hostname === 'localhost') console.warn('[uso]', etiqueta);
  };
})();

// Se coloca al principio de lo que sospechas muerto
function exportarAFormatoAntiguo(datos) {
  marcadorDeUso('exportarAFormatoAntiguo');
  // ... el codigo sigue funcionando igual
  return datos;
}

// Para modulos enteros, en la primera linea del modulo
marcadorDeUso('modulo:informes-heredados');

window.marcarUso = marcadorDeUso;
