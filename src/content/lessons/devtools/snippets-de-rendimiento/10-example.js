// Contador de fotogramas por segundo, con indicador flotante
(() => {
  const CLAVE = '__fps';
  if (globalThis[CLAVE]) { globalThis[CLAVE](); delete globalThis[CLAVE]; return; }

  const caja = document.createElement('div');
  caja.style.cssText = 'position:fixed;top:8px;right:8px;z-index:2147483647;background:#11111b;color:#a6e3a1;font:12px/1.5 monospace;padding:4px 8px;border-radius:4px;pointer-events:none';
  document.body.appendChild(caja);

  let cuadros = 0, ultimo = performance.now(), peor = Infinity, id;
  const muestras = [];
  const bucle = ahora => {
    cuadros++;
    if (ahora - ultimo >= 1000) {
      const fps = Math.round(cuadros * 1000 / (ahora - ultimo));
      peor = Math.min(peor, fps);
      muestras.push(fps);
      caja.textContent = `${fps} fps (peor ${peor})`;
      caja.style.color = fps >= 55 ? '#a6e3a1' : fps >= 30 ? '#f9e2af' : '#f38ba8';
      cuadros = 0; ultimo = ahora;
    }
    id = requestAnimationFrame(bucle);
  };
  id = requestAnimationFrame(bucle);

  globalThis[CLAVE] = () => {
    cancelAnimationFrame(id); caja.remove();
    if (muestras.length) console.log('fps medio:', Math.round(muestras.reduce((a, b) => a + b) / muestras.length), 'peor:', peor);
  };
  console.log('medidor de fps activo; vuelve a ejecutar para pararlo');
})();
