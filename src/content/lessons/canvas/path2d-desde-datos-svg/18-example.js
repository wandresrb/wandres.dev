const d = 'M20 200 C 120 20, 280 380, 380 200';
const camino = new Path2D(d);
const largo = longitud(d);

let t = 0;
function marco() {
  ctx.clearRect(0, 0, 400, 400);
  ctx.strokeStyle = '#45475a'; ctx.lineWidth = 2;
  ctx.stroke(camino);

  const p = puntoEn(d, t);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.rotate(p.angulo);
  ctx.fillStyle = '#a6e3a1';
  ctx.beginPath();
  ctx.moveTo(14, 0); ctx.lineTo(-10, 8); ctx.lineTo(-10, -8);
  ctx.closePath(); ctx.fill();
  ctx.restore();

  t = (t + 0.004) % 1;
  requestAnimationFrame(marco);
}
marco();
