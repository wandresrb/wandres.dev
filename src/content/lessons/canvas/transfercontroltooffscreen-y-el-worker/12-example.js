canvas.addEventListener('pointermove', e => {
  const r = canvas.getBoundingClientRect();
  worker.postMessage({
    tipo: 'puntero',
    x: (e.clientX - r.left),
    y: (e.clientY - r.top),
  });
});
