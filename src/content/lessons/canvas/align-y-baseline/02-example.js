ctx.font = '20px system-ui';
ctx.fillStyle = '#89b4fa';
ctx.strokeStyle = '#f38ba8'; ctx.lineWidth = 1;
ctx.beginPath(); ctx.moveTo(200.5, 10); ctx.lineTo(200.5, 130); ctx.stroke();

['left', 'center', 'right'].forEach((a, i) => {
  ctx.textAlign = a;
  ctx.fillText(`texto ${a}`, 200, 40 + i * 34);
});
