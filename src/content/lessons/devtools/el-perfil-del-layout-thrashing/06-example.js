// Comparativa medible entre el patron malo y el bueno
(() => {
  const host = document.createElement('div');
  host.style.cssText = 'position:absolute;left:-9999px;top:0;width:400px';
  document.body.append(host);
  const nodos = [];
  for (let i = 0; i < 400; i++) {
    const d = document.createElement('div');
    d.textContent = 'Contenido de prueba numero ' + i + ' con texto suficiente para ocupar linea.';
    host.append(d);
    nodos.push(d);
  }

  const malo = () => {
    for (const el of nodos) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; }
  };
  const bueno = () => {
    for (const el of nodos) el.style.height = 'auto';
    const hs = nodos.map(el => el.scrollHeight);
    nodos.forEach((el, i) => { el.style.height = hs[i] + 'px'; });
  };

  const medir = (nombre, fn) => {
    nodos.forEach(el => el.style.height = '');
    void document.body.offsetHeight;      // vaciar trabajo pendiente
    const t = performance.now();
    fn();
    void document.body.offsetHeight;      // forzar el ultimo recalculo
    console.log(nombre, Math.round(performance.now() - t), 'ms');
  };

  medir('alternando lectura y escritura:', malo);
  medir('por lotes separados:        ', bueno);
  host.remove();
})();
