gsap.to('.capa', {
  y: (i, el) => -100 * Number(el.dataset.profundidad),
  duration: 1.2,
  ease: 'none',
});
