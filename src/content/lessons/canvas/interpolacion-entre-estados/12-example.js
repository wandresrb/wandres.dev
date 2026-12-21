function mezclarOklch(a, b, t) {
  const L = mezclar(a.L, b.L, t);
  const C = mezclar(a.C, b.C, t);
  const H = (mezclarAngulo(a.H * Math.PI / 180, b.H * Math.PI / 180, t) * 180 / Math.PI + 360) % 360;
  return `oklch(${L} ${C} ${H})`;
}

const azul  = { L: 0.72, C: 0.14, H: 258 };
const verde = { L: 0.85, C: 0.16, H: 145 };
ctx.fillStyle = mezclarOklch(azul, verde, t);
