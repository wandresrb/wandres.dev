const lineas = ['top', 'hanging', 'middle', 'alphabetic', 'ideographic', 'bottom'];
ctx.font = '28px Georgia, serif';
lineas.forEach((base, i) => {
  const y = 40 + i * 44;
  ctx.strokeStyle = '#f38ba8'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(20, y + 0.5); ctx.lineTo(400, y + 0.5); ctx.stroke();
  ctx.textBaseline = base;
  ctx.fillStyle = '#cdd6f4';
  ctx.fillText('Hpgjéx 漢字', 30, y);
});
