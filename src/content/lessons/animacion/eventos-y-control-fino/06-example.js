function hoverReversible(el, keyframes, duracion = 320) {
  const anim = el.animate(keyframes, { duration: duracion, easing: 'ease-out', fill: 'both' });
  anim.pause();
  anim.currentTime = 0;

  el.addEventListener('pointerenter', () => { anim.playbackRate = 1;  anim.play(); });
  el.addEventListener('pointerleave', () => { anim.playbackRate = -1; anim.play(); });
  el.addEventListener('focus',        () => { anim.playbackRate = 1;  anim.play(); });
  el.addEventListener('blur',         () => { anim.playbackRate = -1; anim.play(); });

  return anim;
}

hoverReversible(document.querySelector('.tarjeta'), {
  transform: ['none', 'translateY(-6px) scale(1.03)'],
  boxShadow: ['0 1px 2px rgba(0,0,0,.2)', '0 12px 28px rgba(0,0,0,.35)'],
  filter: ['saturate(1)', 'saturate(1.15)'],
});
