function revelar(objetivos, opciones = {}) {
  const lista = gsap.utils.toArray(objetivos);
  if (!lista.length) return null;

  return gsap.from(lista, {
    y: 24,
    autoAlpha: 0,
    duration: 0.5,
    stagger: { amount: 0.6, ...opciones },
  });
}

// Todas estas llamadas funcionan.
revelar('.tarjeta');
revelar(document.querySelectorAll('.tarjeta'));
revelar([el1, el2, el3]);
revelar(el1);
