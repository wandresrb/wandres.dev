gsap.from('.item', {
  y: 20,
  autoAlpha: 0,
  duration: 0.4,
  ease: 'power2.out',                              // ease de cada elemento
  stagger: { amount: 1, ease: 'power2.in' },       // ease del reparto
});
