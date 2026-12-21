// Un ease con tres escalones desiguales.
gsap.registerEase('escalones', (p) => {
  if (p < 0.3) return p * 0.5;
  if (p < 0.7) return 0.15 + (p - 0.3) * 2;
  return 0.95 + (p - 0.7) * (0.05 / 0.3);
});

gsap.to('.caja', { x: 400, duration: 1.2, ease: 'escalones' });
