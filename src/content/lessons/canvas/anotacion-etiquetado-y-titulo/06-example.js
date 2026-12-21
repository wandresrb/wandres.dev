function lineaReferencia(g, y, valor, texto) {
  const py = y(valor);
  g.appendChild(el('line', {
    x1: 0, y1: py, x2: ancho, y2: py,
    stroke: '#f9e2af', 'stroke-width': 1.5,
    'stroke-dasharray': '4 4', 'shape-rendering': 'crispEdges',
  }));
  g.appendChild(el('text', {
    x: ancho, y: py, dy: '-0.4em', 'text-anchor': 'end',
    'font-size': 11, fill: '#f9e2af',
  }, [texto]));
}
