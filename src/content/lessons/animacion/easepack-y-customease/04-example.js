// Valores por defecto.
gsap.from(elemento, { duration: 1, opacity: 0, ease: 'rough' });

// Configurado.
gsap.to(elemento, {
  duration: 2,
  y: 300,
  ease: 'rough({strength: 3, points: 50, template: strong.inOut, taper: both, randomize: false})',
});
