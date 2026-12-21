// Empieza a la vez que la anterior.
tl.to('.a', { x: 100, duration: 2 })
  .to('.b', { y: 100, duration: 1 }, '<');

// Empieza justo cuando acaba la anterior. Equivale al comportamiento
// por defecto solo si la anterior es tambien la ultima en el tiempo.
tl.to('.c', { rotation: 90 }, '>');
