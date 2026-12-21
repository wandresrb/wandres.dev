function longitudDeD(d) {
  const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  p.setAttribute('d', d);
  return p.getTotalLength();
}

const d = 'M20 120 C 80 20, 180 20, 240 120';
const largo = longitudDeD(d);
const ruta = new Path2D(d);

let t = 0;
function marco() {
  ctx.clearRect(0, 0, 300, 160);
  ctx.strokeStyle = '#cba6f7';
  ctx.lineWidth = 4;
  ctx.setLineDash([largo, largo]);
  ctx.lineDashOffset = largo * (1 - t);
  ctx.stroke(ruta);
  ctx.setLineDash([]);
  t = Math.min(1, t + 0.01);
  if (t < 1) requestAnimationFrame(marco);
}
marco();
