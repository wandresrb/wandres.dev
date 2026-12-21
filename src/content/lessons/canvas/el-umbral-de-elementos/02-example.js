function generarSvg(n) {
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('viewBox', '0 0 800 600');
  svg.setAttribute('width', '800');
  svg.setAttribute('height', '600');
  const nodos = [];
  for (let i = 0; i < n; i++) {
    const c = document.createElementNS(NS, 'circle');
    c.setAttribute('r', 2);
    c.setAttribute('fill', '#89b4fa');
    svg.appendChild(c);
    nodos.push(c);
  }
  document.body.appendChild(svg);
  return nodos;
}

function medir(nodos, fotogramas = 60) {
  return new Promise(resolve => {
    const tiempos = [];
    let previo = performance.now();
    let k = 0;
    function paso(t) {
      tiempos.push(t - previo);
      previo = t;
      // Mover todo: fuerza recalculo de estilo y layout de cada nodo
      for (const c of nodos) {
        c.setAttribute('cx', Math.random() * 800);
        c.setAttribute('cy', Math.random() * 600);
      }
      if (++k < fotogramas) requestAnimationFrame(paso);
      else {
        tiempos.sort((a, b) => a - b);
        resolve(tiempos[Math.floor(tiempos.length * 0.95)]);  // p95
      }
    }
    requestAnimationFrame(paso);
  });
}
