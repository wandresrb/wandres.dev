// Detecta repintado continuo midiendo la cadencia de fotogramas en reposo
(() => {
  let fotogramas = 0, inicio = performance.now(), ultimo = inicio;
  const huecos = [];

  const tick = t => {
    fotogramas++;
    huecos.push(t - ultimo);
    ultimo = t;
    if (t - inicio < 5000) requestAnimationFrame(tick);
    else {
      const activos = huecos.filter(h => h < 100).length;
      const media = huecos.reduce((s, h) => s + h, 0) / huecos.length;
      console.table([{
        segundos: 5,
        fotogramas,
        fpsMedio: Math.round(1000 / media),
        fotogramasEnReposo: activos,
        veredicto: fotogramas > 200
          ? 'Se estan produciendo fotogramas sin interaccion: hay algo animandose'
          : 'Cadencia baja: la pagina esta en reposo de verdad'
      }]);
    }
  };
  console.log('No toques la pagina durante cinco segundos.');
  requestAnimationFrame(tick);
})();
