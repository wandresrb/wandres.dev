// Referencia de rendimiento comparable entre maquinas y dispositivos
(async () => {
  const medir = (nombre, fn) => {
    // Una pasada de calentamiento para que el motor optimice
    fn();
    const t0 = performance.now();
    const r = fn();
    const ms = performance.now() - t0;
    return { prueba: nombre, ms: Math.round(ms), resultado: typeof r };
  };

  const resultados = [];

  resultados.push(medir('aritmetica', () => {
    let x = 0;
    for (let i = 0; i < 3e6; i++) x += Math.sqrt(i) % 7;
    return x;
  }));

  resultados.push(medir('cadenas', () => {
    let s = '';
    for (let i = 0; i < 60000; i++) s += 'abc' + i;
    return s.length;
  }));

  resultados.push(medir('objetos', () => {
    const a = [];
    for (let i = 0; i < 200000; i++) a.push({ i, v: 'valor' + i });
    return a.reduce((s, o) => s + o.i, 0);
  }));

  resultados.push(medir('json', () => {
    const datos = Array.from({ length: 20000 }, (_, i) => ({ id: i, nombre: 'fila ' + i, activo: i % 2 === 0 }));
    return JSON.parse(JSON.stringify(datos)).length;
  }));

  resultados.push(medir('dom', () => {
    const host = document.createElement('div');
    host.style.cssText = 'position:absolute;left:-9999px';
    document.body.append(host);
    for (let i = 0; i < 4000; i++) {
      const d = document.createElement('div');
      d.className = 'fila';
      d.textContent = 'contenido ' + i;
      host.append(d);
    }
    void host.offsetHeight;   // forzar disposicion
    const n = host.children.length;
    host.remove();
    return n;
  }));

  console.table(resultados);
  const total = resultados.reduce((s, r) => s + r.ms, 0);
  console.log('TOTAL:', total, 'ms');
  console.log('Ejecuta esto mismo en el dispositivo objetivo por depuracion remota');
  console.log('y divide: ese cociente es tu factor de ralentizacion real.');
})();
