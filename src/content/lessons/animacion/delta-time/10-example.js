// Fuerza aproximadamente 30 frames por segundo saltandose uno de cada dos
let salta = false;
function frameDePrueba(ts) {
  salta = !salta;
  if (!salta) frame(ts);
  requestAnimationFrame(frameDePrueba);
}
