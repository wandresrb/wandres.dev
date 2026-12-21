function imprimirDesglose(d) {
  const filas = [
    ['TTFB', d.ttfb, 40],
    ['Retraso de carga', d.retrasoCarga, 10],
    ['Duracion de carga', d.duracionCarga, 40],
    ['Retraso de render', d.retrasoRender, 10],
  ];
  console.log('LCP total:', d.lcp, 'ms');
  for (const [nombre, ms, objetivo] of filas) {
    const pct = Math.round((ms / d.lcp) * 100);
    console.log(
      (pct > objetivo ? '[!]' : '[ ]'),
      nombre.padEnd(20),
      String(ms).padStart(5) + 'ms',
      String(pct).padStart(3) + '%',
      '| referencia ' + objetivo + '%',
    );
  }
}
