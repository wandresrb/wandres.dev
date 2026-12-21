// Rectangulo con radio independiente por esquina. Devuelve el atributo d.
function rectRedondeado(x, y, w, h, { ti = 0, td = 0, bd = 0, bi = 0 } = {}) {
  const max = Math.min(w, h) / 2;
  const a = Math.min(ti, max), b = Math.min(td, max);
  const c = Math.min(bd, max), d = Math.min(bi, max);
  return [
    `M ${x + a} ${y}`,
    `H ${x + w - b}`, `A ${b} ${b} 0 0 1 ${x + w} ${y + b}`,
    `V ${y + h - c}`, `A ${c} ${c} 0 0 1 ${x + w - c} ${y + h}`,
    `H ${x + d}`,     `A ${d} ${d} 0 0 1 ${x} ${y + h - d}`,
    `V ${y + a}`,     `A ${a} ${a} 0 0 1 ${x + a} ${y}`,
    'Z',
  ].join(' ');
}

// Tarjeta con las dos esquinas de arriba redondeadas
rectRedondeado(0, 0, 200, 120, { ti: 16, td: 16 });
