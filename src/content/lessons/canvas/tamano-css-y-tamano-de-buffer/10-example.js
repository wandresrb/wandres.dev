function diagnosticar(canvas) {
  const r = canvas.getBoundingClientRect();
  const dpr = window.devicePixelRatio;
  console.table({
    'buffer':          `${canvas.width} x ${canvas.height}`,
    'caja CSS':        `${r.width.toFixed(1)} x ${r.height.toFixed(1)}`,
    'pixeles fisicos': `${(r.width * dpr).toFixed(1)} x ${(r.height * dpr).toFixed(1)}`,
    'devicePixelRatio': dpr,
    'escala aplicada':  (r.width / canvas.width).toFixed(3),
  });
}
