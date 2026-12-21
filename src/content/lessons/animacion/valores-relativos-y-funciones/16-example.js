gsap.to('.tarjeta', {
  x: (i, el) => (el.classList.contains('destacada') ? 0 : 60),
  autoAlpha: (i, el) => (el.classList.contains('oculta') ? 0 : 1),
  duration: 0.5,
});
