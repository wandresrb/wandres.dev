const ro = new ResizeObserver(entradas => {
  for (const e of entradas) {
    const caja = e.devicePixelContentBoxSize?.[0];
    const dpr = window.devicePixelRatio || 1;
    const ancho = caja ? caja.inlineSize : Math.round(e.contentRect.width * dpr);
    const alto  = caja ? caja.blockSize  : Math.round(e.contentRect.height * dpr);
    worker.postMessage({ tipo: 'resize', ancho, alto, dpr });
  }
});
try { ro.observe(canvas, { box: 'device-pixel-content-box' }); }
catch { ro.observe(canvas, { box: 'content-box' }); }
