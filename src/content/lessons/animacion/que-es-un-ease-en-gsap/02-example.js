// Un ease escrito a mano: acelera de forma cuadratica.
gsap.to('.caja', {
  x: 300,
  duration: 1,
  ease: (p) => p * p,
});
