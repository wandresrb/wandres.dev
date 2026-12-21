function textoMultilinea(lineas, x, y, interlineado = 1.35) {
  const tramos = lineas
    .map((l, i) => `<tspan x="${x}" dy="${i === 0 ? 0 : interlineado + 'em'}">${l}</tspan>`)
    .join('');
  return `<text x="${x}" y="${y}">${tramos}</text>`;
}
