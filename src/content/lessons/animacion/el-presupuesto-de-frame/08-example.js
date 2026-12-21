let anterior = null;
const VELOCIDAD = 240; // pixeles por segundo

function paso(t) {
  if (anterior !== null) {
    const dt = Math.min((t - anterior) / 1000, 0.05); // acota el salto tras un bloqueo
    posicion += VELOCIDAD * dt;
    elemento.style.transform = `translateX(${posicion}px)`;
  }
  anterior = t;
  requestAnimationFrame(paso);
}
requestAnimationFrame(paso);
