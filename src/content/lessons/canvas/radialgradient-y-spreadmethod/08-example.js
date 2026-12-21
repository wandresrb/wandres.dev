function conico(cx, cy, r, colores, n = 90) {
  const piezas = [];
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * 2 * Math.PI - Math.PI / 2;
    const a1 = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
    // Un grado de solape evita las costuras del antialiasing
    const a1s = a1 + 0.004;
    const p = a => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const [x0, y0] = p(a0), [x1, y1] = p(a1s);
    const d = `M ${cx} ${cy} L ${x0} ${y0} A ${r} ${r} 0 0 1 ${x1} ${y1} Z`;
    piezas.push(`<path d="${d}" fill="${colores(i / n)}" />`);
  }
  return piezas.join('');
}
