function crearTransicion(desde, hasta, duracion) {
  return { desde, hasta, duracion, t: 0, activa: true };
}

function avanzarTransicion(tr, dt) {
  if (!tr.activa) return tr.hasta;
  tr.t = Math.min(1, tr.t + dt / tr.duracion);
  if (tr.t === 1) tr.activa = false;
  return mezclar(tr.desde, tr.hasta, tr.t);
}
