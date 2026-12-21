const VELOCIDAD = 120;      // pixeles por segundo, una decision de diseno
let x = 0;
let anterior = null;

function frame(ts) {
  if (anterior === null) anterior = ts;      // el primer frame no tiene delta
  const dt = (ts - anterior) / 1000;         // segundos
  anterior = ts;

  x += VELOCIDAD * dt;
  caja.style.transform = `translateX(${x}px)`;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
