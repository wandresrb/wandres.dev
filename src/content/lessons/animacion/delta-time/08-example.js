const SUAVIZADO = 8;    // mayor es mas rapido; se lee como uno partido por segundos

function frame(ts) {
  if (anterior === null) anterior = ts;
  const dt = (ts - anterior) / 1000;
  anterior = ts;

  const factor = 1 - Math.exp(-SUAVIZADO * dt);
  x += (objetivo - x) * factor;

  cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  requestAnimationFrame(frame);
}
