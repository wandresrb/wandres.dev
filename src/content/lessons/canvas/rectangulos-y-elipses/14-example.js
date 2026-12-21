function elipse(ctx, cx, cy, rx, ry, rot = 0) {
  ctx.moveTo(cx + rx * Math.cos(rot), cy + rx * Math.sin(rot));
  ctx.ellipse(cx, cy, rx, ry, rot, 0, Math.PI * 2);
}

ctx.beginPath();
elipse(ctx, 120, 100, 90, 45, -Math.PI / 8);
ctx.fillStyle = '#f5c2e7';
ctx.fill();
