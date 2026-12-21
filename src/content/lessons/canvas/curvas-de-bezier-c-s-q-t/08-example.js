// Q(p0, c, p1) equivale a C(c1, c2, p1) con estos controles
function quadACubic(p0, c, p1) {
  return {
    c1: { x: p0.x + (2 / 3) * (c.x - p0.x), y: p0.y + (2 / 3) * (c.y - p0.y) },
    c2: { x: p1.x + (2 / 3) * (c.x - p1.x), y: p1.y + (2 / 3) * (c.y - p1.y) },
  };
}
