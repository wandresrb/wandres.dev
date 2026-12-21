// Auditoria de escuchas en los objetivos de vida larga
// getEventListeners solo existe en la consola de las DevTools
(() => {
  const objetivos = [window, document, document.body, document.documentElement];
  const filas = [];
  for (const o of objetivos) {
    let mapa;
    try { mapa = getEventListeners(o); } catch { console.warn('Ejecútalo en la consola de DevTools.'); return; }
    for (const [tipo, lista] of Object.entries(mapa)) {
      filas.push({
        objetivo: o === window ? 'window' : (o.nodeName || String(o)).toLowerCase(),
        evento: tipo,
        cuantos: lista.length,
        pasivos: lista.filter(l => l.passive).length,
        unaVez: lista.filter(l => l.once).length
      });
    }
  }
  filas.sort((a, b) => b.cuantos - a.cuantos);
  console.table(filas);
  const total = filas.reduce((s, f) => s + f.cuantos, 0);
  console.log('Total de escuchas en objetivos de vida larga:', total);
  console.log('Repite esta medida tras varios ciclos de tu aplicacion.');
  console.log('Si el numero crece, hay registros que no se estan quitando.');
})();
