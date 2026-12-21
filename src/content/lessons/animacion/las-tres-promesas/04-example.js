const t = document.startViewTransition(mutar);

t.ready.then(animarPseudos, () => {
  /* La transicion no llego a ocurrir: no hay nada que animar. */
});
