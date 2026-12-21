const items = gsap.utils.toArray('.item');

// Filtrar antes de animar.
const visibles = items.filter((el) => el.offsetParent !== null);
gsap.to(visibles, { autoAlpha: 1, stagger: 0.05 });

// Un tween distinto por elemento, con datos leidos del propio elemento.
items.forEach((el) => {
  const factor = Number(el.dataset.paralaje ?? 1);
  gsap.to(el, { y: -80 * factor, duration: 1.2, ease: 'none' });
});

// Saber cuantos hay para calcular tiempos.
const paso = 1.2 / items.length;
