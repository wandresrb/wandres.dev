const reducido = matchMedia('(prefers-reduced-motion: reduce)');
function animar() {
  if (reducido.matches) { dibujarEstadoFinal(); return; }   // sin bucle
  requestAnimationFrame(animar);
}
reducido.addEventListener('change', animar);
