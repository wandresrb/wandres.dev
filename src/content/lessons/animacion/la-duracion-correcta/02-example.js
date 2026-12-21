// Cuanto tarda el usuario en ver una respuesta a su pulsacion.
boton.addEventListener('pointerdown', (e) => {
  const t0 = e.timeStamp;
  requestAnimationFrame(() => {
    const anim = boton.getAnimations()[0];
    console.log('primer fotograma en', performance.now() - t0, 'ms');
    if (anim) console.log('senal completa en', anim.effect.getComputedTiming().endTime, 'ms');
  });
});
