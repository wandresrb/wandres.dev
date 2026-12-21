const tl = gsap.timeline({
  defaults: { duration: 0.8, ease: 'power2.out' },
});

tl.to('.logo',    { autoAlpha: 1, duration: 0.6 })   // sobrescribe la duracion
  .to('.titular', { y: 0, autoAlpha: 1 })            // hereda 0.8 y power2.out
  .to('.texto',   { y: 0, autoAlpha: 1 })
  .to('.boton',   { scale: 1, autoAlpha: 1, ease: 'back.out(1.6)' });  // su propio ease
