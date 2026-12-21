function medirNodos(n) {
  const cont = document.createElement('div');
  cont.style.cssText = 'font:14px/1.5 system-ui;width:800px';
  document.body.appendChild(cont);

  // 1. Construir fuera del documento: sin cajas, sin estilo, sin layout.
  const t0 = performance.now();
  const frag = document.createDocumentFragment();
  for (let i = 0; i < n; i++) {
    const fila = document.createElement('div');
    fila.className = 'fila';
    const a = document.createElement('span');
    a.className = 'col-id';
    a.textContent = String(i);
    const b = document.createElement('span');
    b.className = 'col-nombre';
    b.textContent = 'elemento numero ' + i;
    fila.append(a, b);
    frag.appendChild(fila);
  }
  const t1 = performance.now();

  // 2. Conectar y forzar estilo + layout de todo.
  cont.appendChild(frag);
  cont.getBoundingClientRect();
  const t2 = performance.now();

  // 3. Invalidar: cuanto cuesta UN cambio cuando ya hay N nodos.
  cont.style.fontSize = '14.001px';
  cont.getBoundingClientRect();
  const t3 = performance.now();

  cont.remove();
  return {
    nodos: n * 3,
    construir: +(t1 - t0).toFixed(1),
    primerRender: +(t2 - t1).toFixed(1),
    invalidacion: +(t3 - t2).toFixed(1),
  };
}

console.table([500, 2000, 10000, 30000].map(medirNodos));
