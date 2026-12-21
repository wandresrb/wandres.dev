// Vigila las tareas largas y quien las causa
(() => {
  const CLAVE = '__tareasLargas';
  if (globalThis[CLAVE]) { globalThis[CLAVE](); delete globalThis[CLAVE]; console.log('observador de tareas largas detenido'); return; }

  const registro = [];
  const obs = new PerformanceObserver(lista => {
    for (const e of lista.getEntries()) {
      registro.push(e);
      const origen = e.attribution?.[0];
      console.warn(
        `%ctarea larga%c ${Math.round(e.duration)} ms`,
        'background:#f9e2af;color:#11111b;padding:1px 5px;border-radius:3px', '',
        origen ? `origen: ${origen.name} ${origen.containerType || ''} ${origen.containerName || ''}` : ''
      );
    }
  });
  try { obs.observe({ type: 'longtask', buffered: true }); }
  catch { console.error('este navegador no soporta longtask'); return; }

  globalThis[CLAVE] = () => { obs.disconnect(); console.table(registro.map(e => ({ inicio: Math.round(e.startTime), ms: Math.round(e.duration) }))); };
  console.log('observando tareas largas; vuelve a ejecutar para parar y ver el resumen');
})();
