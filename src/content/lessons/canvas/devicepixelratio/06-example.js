export function crearDensidad({ maximo = Infinity } = {}) {
  const oyentes = new Set();
  let mql = null;

  const valor = () => Math.min(window.devicePixelRatio || 1, maximo);

  function suscribir() {
    mql = matchMedia(`(resolution: ${window.devicePixelRatio}dppx)`);
    mql.addEventListener('change', notificar, { once: true });
  }
  function notificar() {
    for (const f of oyentes) f(valor());
    suscribir();
  }

  suscribir();
  return {
    get valor() { return valor(); },
    alCambiar(f) { oyentes.add(f); return () => oyentes.delete(f); },
  };
}
