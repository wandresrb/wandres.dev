// Registra cada salto de layout con los elementos que se movieron
(() => {
  const CLAVE = '__saltos';
  if (globalThis[CLAVE]) { globalThis[CLAVE](); delete globalThis[CLAVE]; return; }

  let acumulado = 0;
  const obs = new PerformanceObserver(lista => {
    for (const e of lista.getEntries()) {
      if (e.hadRecentInput) continue;          // los provocados por el usuario no cuentan
      acumulado += e.value;
      console.groupCollapsed(`%csalto%c ${e.value.toFixed(4)} (acumulado ${acumulado.toFixed(4)})`,
        'background:#f38ba8;color:#11111b;padding:1px 5px;border-radius:3px', '');
      for (const f of e.sources || []) {
        console.log(f.node, 'de', JSON.stringify(f.previousRect), 'a', JSON.stringify(f.currentRect));
      }
      console.groupEnd();
    }
  });
  try { obs.observe({ type: 'layout-shift', buffered: true }); }
  catch { console.error('este navegador no soporta layout-shift'); return; }

  globalThis[CLAVE] = () => { obs.disconnect(); console.log('acumulado final:', acumulado.toFixed(4)); };
  console.log('observando saltos de layout; vuelve a ejecutar para parar');
})();
