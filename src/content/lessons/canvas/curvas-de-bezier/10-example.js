function reflejar(punto, centro) {
  return { x: 2 * centro.x - punto.x, y: 2 * centro.y - punto.y };
}

const p0 = { x: 40, y: 150 };
const c1 = { x: 90, y: 40 };
const c2 = { x: 150, y: 40 };
const p1 = { x: 190, y: 150 };
// Reflejamos c2 respecto a p1 para que el empalme sea suave
const c3 = reflejar(c2, p1);
const c4 = { x: 300, y: 250 };
const p2 = { x: 340, y: 150 };

ctx.beginPath();
ctx.moveTo(p0.x, p0.y);
ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p1.x, p1.y);
ctx.bezierCurveTo(c3.x, c3.y, c4.x, c4.y, p2.x, p2.y);
ctx.strokeStyle = '#a6e3a1'; ctx.lineWidth = 4;
ctx.stroke();
