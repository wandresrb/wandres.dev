// Animar esto con rAF invalida el documento entero, 60 veces por segundo.
function pulso(t) {
  const h = 250 + Math.sin(t / 500) * 40;
  document.documentElement.style.setProperty('--acento', `oklch(70% 0.15 ${h})`);
  requestAnimationFrame(pulso);
}
