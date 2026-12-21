// En la pagina que se abandona
window.addEventListener('pageswap', (e) => {
  if (!e.viewTransition) return;   // no hay transicion: nada que hacer
  // ... preparar el estado antiguo
});

// En la pagina que llega
window.addEventListener('pagereveal', (e) => {
  if (!e.viewTransition) return;
  // ... preparar el estado nuevo
});
