const camara = new Camara();

canvas.addEventListener('wheel', e => {
  e.preventDefault();
  const r = canvas.getBoundingClientRect();
  camara.zoomEn(e.clientX - r.left, e.clientY - r.top,
                e.deltaY < 0 ? 1.1 : 1 / 1.1);
  pintar();
}, { passive: false });

function pintar() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  camara.aplicar(ctx, window.devicePixelRatio || 1);
  for (const f of escena) { ctx.fillStyle = f.color; ctx.fillRect(f.x, f.y, f.w, f.h); }
}
