function crearBucle(callback, { dtMax = 0.25 } = {}) {
  let id = null;
  let anterior = null;

  function paso(ts) {
    if (anterior === null) anterior = ts;
    const dt = Math.min((ts - anterior) / 1000, dtMax);
    anterior = ts;

    if (callback(dt, ts) === false) { parar(); return; }
    id = requestAnimationFrame(paso);
  }

  function arrancar() {
    if (id !== null) return;
    anterior = null;
    id = requestAnimationFrame(paso);
  }

  function parar() {
    if (id === null) return;
    cancelAnimationFrame(id);
    id = null;
    anterior = null;
  }

  return { arrancar, parar, get activo() { return id !== null; } };
}
