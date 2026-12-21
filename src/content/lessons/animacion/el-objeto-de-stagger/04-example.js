// Emanan desde el centro de la lista.
gsap.from('.tarjeta', {
  scale: 0.8,
  autoAlpha: 0,
  duration: 0.5,
  stagger: { amount: 0.8, from: 'center' },
});

// Desde el quinto elemento hacia fuera.
gsap.from('.tarjeta', { autoAlpha: 0, stagger: { each: 0.06, from: 4 } });
