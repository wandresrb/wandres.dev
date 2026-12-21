// Cuantas animaciones compiten y de que tipo.
console.table(el.getAnimations().map(a => ({
  clase: a.constructor.name,
  propiedades: Object.keys(a.effect.getKeyframes()[0] ?? {}),
  estado: a.playState,
})));
