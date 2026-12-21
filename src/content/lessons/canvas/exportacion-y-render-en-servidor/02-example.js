// Node, cero dependencias, cero navegador
function graficoLineas(datos, { ancho = 640, alto = 240,
                                m = { arriba: 12, dcha: 12, abajo: 24, izda: 40 } } = {}) {
  const w = ancho - m.izda - m.dcha;
  const h = alto - m.arriba - m.abajo;
  const xs = datos.map(d => d.t);
  const ys = datos.map(d => d.v);
  const [x0, x1] = [Math.min(...xs), Math.max(...xs)];
  const y1max = Math.max(...ys);

  const px = t => ((t - x0) / (x1 - x0)) * w;
  const py = v => h - (v / y1max) * h;
  const r1 = n => Math.round(n * 10) / 10;

  const d = datos.map((p, i) =>
    `${i ? 'L' : 'M'}${r1(px(p.t))} ${r1(py(p.v))}`).join('');

  const marcas = [0, 0.5, 1].map(f => {
    const v = f * y1max, y = r1(py(v));
    return `<line x1="0" y1="${y}" x2="${w}" y2="${y}" stroke="#313244"/>` +
           `<text x="-8" y="${y}" dy="0.32em" text-anchor="end" ` +
           `font-size="11" fill="#a6adc8">${Math.round(v)}</text>`;
  }).join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${ancho} ${alto}" ` +
         `width="${ancho}" height="${alto}" role="img" aria-label="Evolucion de la metrica">` +
         `<g transform="translate(${m.izda},${m.arriba})">${marcas}` +
         `<path d="${d}" fill="none" stroke="#89b4fa" stroke-width="2" ` +
         `stroke-linejoin="round" stroke-linecap="round"/></g></svg>`;
}
