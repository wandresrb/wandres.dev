// Reparte los elementos con una posicion inicial dependiente del indice.
gsap.set('.punto', {
  x: (i) => i * 24,
  opacity: (i) => 1 - i * 0.05,
});
