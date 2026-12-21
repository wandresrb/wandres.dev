const RUTAS = ['/', '/blog', '/proyectos', '/sobre-mi'];

function tiposDe(desde, hasta) {
  const i = RUTAS.indexOf(desde);
  const j = RUTAS.indexOf(hasta);
  if (i === -1 || j === -1) return ['salto'];
  return [j > i ? 'adelante' : 'atras'];
}

export function navegar(desde, hasta, mutacion) {
  if (!document.startViewTransition) {
    mutacion();
    return;
  }

  const t = document.startViewTransition({
    update: mutacion,
    types: tiposDe(desde, hasta),
  });

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    t.skipTransition();
  }

  t.ready.catch(() => {});
  return t;
}
