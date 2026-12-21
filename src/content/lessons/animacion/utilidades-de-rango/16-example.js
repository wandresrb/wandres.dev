// Cada elemento coge un color de la lista, ciclando.
gsap.to('.punto', {
  backgroundColor: gsap.utils.wrap(['#f38ba8', '#a6e3a1', '#89b4fa']),
  duration: 0.6,
});
