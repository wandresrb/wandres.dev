function renderizar(raiz, spec, m) {
  raiz.replaceChildren();
  raiz.setAttribute('viewBox',
    `0 0 ${spec.ancho + m.izda + m.dcha} ${spec.alto + m.arriba + m.abajo}`);

  const ejes = el('g', { transform: `translate(${m.izda},${m.arriba})` },
    spec.marcas.flatMap(t => [
      el('line', { x1: 0, y1: t.y, x2: spec.ancho, y2: t.y,
                   stroke: '#313244', 'shape-rendering': 'crispEdges' }),
      el('text', { x: -8, y: t.y, dy: '0.32em', 'text-anchor': 'end',
                   'font-size': 11, fill: '#a6adc8' }, [t.texto]),
    ]));

  const marcas = el('g', { transform: `translate(${m.izda},${m.arriba})` },
    spec.barras.map(b =>
      el('rect', { x: b.x, y: b.y, width: b.ancho, height: b.alto,
                   fill: '#89b4fa', rx: 2,
                   'data-clave': b.clave })));

  raiz.append(ejes, marcas);
}
