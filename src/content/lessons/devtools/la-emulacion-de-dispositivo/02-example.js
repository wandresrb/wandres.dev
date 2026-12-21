// Todo lo que define el contexto de visualizacion actual
(() => {
  const datos = {
    areaVisibleCSS: innerWidth + ' x ' + innerHeight,
    pantallaCSS: screen.width + ' x ' + screen.height,
    relacionPixeles: devicePixelRatio,
    pixelesFisicos: Math.round(innerWidth * devicePixelRatio) + ' x ' +
                    Math.round(innerHeight * devicePixelRatio),
    orientacion: screen.orientation?.type ?? (innerWidth > innerHeight ? 'horizontal' : 'vertical'),
    puntero: matchMedia('(pointer: coarse)').matches ? 'grueso' : 'fino',
    hover: matchMedia('(hover: hover)').matches ? 'si' : 'no',
    puntosDeContacto: navigator.maxTouchPoints,
    nucleos: navigator.hardwareConcurrency ?? 'no expuesto',
    memoriaGB: navigator.deviceMemory ?? 'no expuesta',
    conexion: navigator.connection?.effectiveType ?? 'no expuesta',
    ahorroDatos: navigator.connection?.saveData ?? 'no expuesto',
    // El area visible real descontando barras del navegador
    unidadVH: getComputedStyle(document.documentElement).getPropertyValue('--vh') || 'no definida'
  };
  console.table([datos]);

  // Encuentra los puntos de ruptura declarados en el CSS del sitio
  const puntos = new Set();
  for (const hoja of document.styleSheets) {
    let reglas; try { reglas = hoja.cssRules; } catch { continue; }
    const buscar = (lista) => {
      for (const r of lista) {
        if (r.media?.mediaText) {
          for (const m of r.media.mediaText.match(/\d+(\.\d+)?(px|em|rem)/g) ?? []) puntos.add(m);
        }
        if (r.cssRules) buscar(r.cssRules);
      }
    };
    buscar(reglas);
  }
  console.log('Puntos de ruptura declarados en el CSS:',
    [...puntos].sort((a, b) => parseFloat(a) - parseFloat(b)).join(', '));
  console.log('Comprueba la disposicion justo por encima y por debajo de cada uno.');
})();
