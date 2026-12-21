export function conTransicion(mutacion, { reducido = null } = {}) {
  if (!document.startViewTransition) {
    const r = mutacion();
    return { ready: Promise.reject(), finished: Promise.resolve(r) };
  }

  const t = document.startViewTransition(mutacion);

  const prefiereReducir =
    reducido ?? matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefiereReducir) t.skipTransition();

  t.ready.catch(() => {});     // el rechazo por interrupcion es normal
  return t;
}
