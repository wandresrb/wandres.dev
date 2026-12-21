const anim = el.animate(
  { transform: ['translateX(0)', 'translateX(600px)'] },
  { duration: 3000, easing: 'cubic-bezier(0.4, 0, 0.2, 1)', fill: 'both' }
);

function frame() {
  const p = anim.effect.getComputedTiming().progress;
  if (p !== null) {
    // Dibuja una estela en canvas usando el mismo progreso, con la misma curva
    dibujarEstela(p);
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
