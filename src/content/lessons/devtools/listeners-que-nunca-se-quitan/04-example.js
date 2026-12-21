// Contabilidad de altas y bajas de escuchas, para desarrollo
(() => {
  const cuentas = new Map();
  const clave = (objetivo, tipo) =>
    (objetivo === window ? 'window' : objetivo?.nodeName || String(objetivo)) + ' :: ' + tipo;

  const alta = EventTarget.prototype.addEventListener;
  const baja = EventTarget.prototype.removeEventListener;

  EventTarget.prototype.addEventListener = function (tipo, fn, opts) {
    const k = clave(this, tipo);
    const c = cuentas.get(k) || { altas: 0, bajas: 0 };
    c.altas++; cuentas.set(k, c);
    return alta.call(this, tipo, fn, opts);
  };
  EventTarget.prototype.removeEventListener = function (tipo, fn, opts) {
    const k = clave(this, tipo);
    const c = cuentas.get(k) || { altas: 0, bajas: 0 };
    c.bajas++; cuentas.set(k, c);
    return baja.call(this, tipo, fn, opts);
  };

  window.balanceEscuchas = (soloDesequilibrados = true) => {
    const filas = [...cuentas].map(([k, c]) => ({
      objetivoYEvento: k, altas: c.altas, bajas: c.bajas, vivos: c.altas - c.bajas
    })).filter(f => !soloDesequilibrados || f.vivos > 0)
      .sort((a, b) => b.vivos - a.vivos);
    console.table(filas);
    return filas;
  };

  window.restaurarEscuchas = () => {
    EventTarget.prototype.addEventListener = alta;
    EventTarget.prototype.removeEventListener = baja;
    console.log('Interceptores retirados.');
  };

  console.log('Contabilizando. Ejecuta el ciclo y luego balanceEscuchas().');
})();
