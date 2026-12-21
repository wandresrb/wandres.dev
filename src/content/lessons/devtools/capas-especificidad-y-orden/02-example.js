// Que animaciones y transiciones estan afectando ahora mismo a este elemento
console.table(
  $0.getAnimations().map(a => ({
    tipo: a.constructor.name,
    propiedad: a.transitionProperty ?? a.animationName ?? '',
    estado: a.playState
  }))
);
