function crearPanel(panel) {
  const anim = panel.animate(
    { transform: ['translateX(-100%)', 'translateX(0)'], opacity: [0, 1] },
    { duration: 280, easing: 'cubic-bezier(0.2, 0, 0, 1)', fill: 'both' }
  );
  anim.pause();
  anim.currentTime = 0;

  return {
    abrir()  { anim.playbackRate = 1;  anim.play(); return anim.finished; },
    cerrar() { anim.playbackRate = -1; anim.play(); return anim.finished; },
    alternar() { anim.reverse(); return anim.finished; },
    get abierto() { return anim.playbackRate > 0 && anim.playState === 'finished'; },
  };
}
