// Se puede volver a crear las veces que haga falta.
gsap.fromTo('.item',
  { autoAlpha: 0, y: 24 },
  { autoAlpha: 1, y: 0, duration: 0.5 }
);
