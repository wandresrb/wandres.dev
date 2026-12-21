function quienManda(el, propiedad) {
  return el.getAnimations()
    .filter((a) => a.effect.getKeyframes().some((k) => propiedad in k))
    .map((a) => ({
      tipo: a.constructor.name,
      id: a.id || a.animationName || a.transitionProperty,
      composite: a.effect.composite,
      estado: a.playState,
    }));
}

quienManda(document.querySelector('.tarjeta'), 'transform');
