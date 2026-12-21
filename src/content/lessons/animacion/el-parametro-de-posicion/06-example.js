// Estos tres arrancan simultaneamente en el instante cero.
tl.to('.a', { x: 100 }, 0)
  .to('.b', { y: 100 }, 0)
  .to('.c', { rotation: 90 }, 0);
