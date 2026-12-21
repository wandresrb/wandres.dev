const anim = el.animate(kf, { duration: 1000, easing: 'linear', fill: 'both' });
anim.playbackRate = 0;

contenedor.addEventListener('pointermove', (e) => {
  const r = contenedor.getBoundingClientRect();
  const p = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
  anim.currentTime = p * 1000;
});
