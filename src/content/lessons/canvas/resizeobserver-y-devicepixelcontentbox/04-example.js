function observarPixelesReales(elemento, callback) {
  const ro = new ResizeObserver(entradas => {
    for (const e of entradas) {
      const caja = e.devicePixelContentBoxSize?.[0];
      if (caja) {
        callback(caja.inlineSize, caja.blockSize, true);
      } else {
        // Respaldo: caja de contenido en pixeles CSS por el ratio actual
        const c = e.contentBoxSize?.[0];
        const dpr = window.devicePixelRatio || 1;
        const w = c ? c.inlineSize : e.contentRect.width;
        const h = c ? c.blockSize  : e.contentRect.height;
        callback(Math.round(w * dpr), Math.round(h * dpr), false);
      }
    }
  });

  try {
    ro.observe(elemento, { box: 'device-pixel-content-box' });
  } catch {
    ro.observe(elemento, { box: 'content-box' });
  }
  return () => ro.disconnect();
}
