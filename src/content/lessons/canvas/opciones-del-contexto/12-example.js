const ctx = tinta.getContext('2d', { desynchronized: true, alpha: false });
tinta.addEventListener('pointermove', e => {
  // getCoalescedEvents recupera las muestras intermedias que el navegador
  // agrupo, esencial para trazos suaves con lapiz de alta frecuencia
  for (const p of e.getCoalescedEvents()) {
    ctx.lineTo(p.offsetX, p.offsetY);
  }
  ctx.stroke();
});
