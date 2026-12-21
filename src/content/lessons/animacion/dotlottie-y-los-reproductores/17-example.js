const sinMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)");
if (sinMovimiento.matches) {
  animacion.goToAndStop(Math.floor(animacion.totalFrames * 0.5), true);
} else {
  animacion.play();
}
