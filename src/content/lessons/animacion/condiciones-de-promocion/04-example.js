// Devuelve las propiedades del efecto que no pertenecen al
// conjunto componible garantizado en los tres motores.
const COMPONIBLES = new Set([
  'transform', 'translate', 'rotate', 'scale',
  'opacity', 'filter', 'backdropFilter',
  'offset', 'composite', 'easing', 'computedOffset',
]);

function propiedadesNoComponibles(animacion) {
  const vistas = new Set();
  for (const fotograma of animacion.effect.getKeyframes()) {
    for (const clave of Object.keys(fotograma)) {
      if (!COMPONIBLES.has(clave)) vistas.add(clave);
    }
  }
  return [...vistas];
}

for (const a of document.getAnimations()) {
  const malas = propiedadesNoComponibles(a);
  if (malas.length) console.warn('No se compondra por:', malas, a);
}
