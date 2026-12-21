gsap.to('.caja', {
  y: 100,
  duration: 0.5,
  stagger(index, target, list) {
    // Retardo desde el principio, no desde el elemento anterior.
    return Number(target.dataset.orden) * 0.1;
  },
});
