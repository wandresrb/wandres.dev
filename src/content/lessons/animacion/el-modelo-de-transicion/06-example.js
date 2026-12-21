// Equivalente robusto usando el modelo de animacion.
const [transicion] = el.getAnimations().filter(
  (a) => a.transitionProperty === 'translate'
);
await transicion?.finished.catch(() => {});
