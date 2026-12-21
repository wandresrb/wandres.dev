function pintarReloj(ctx, r, hora, minuto) {
  // Todo se dibuja como si el reloj estuviera en el origen, radio r
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.stroke();

  for (let i = 0; i < 12; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 6);
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.85);
    ctx.lineTo(0, -r * 0.95);
    ctx.stroke();
    ctx.restore();
  }

  aguja(ctx, ((hora % 12) + minuto / 60) / 12, r * 0.5, 5);
  aguja(ctx, minuto / 60, r * 0.8, 3);
}

function aguja(ctx, fraccion, largo, grosor) {
  ctx.save();
  ctx.rotate(fraccion * Math.PI * 2);
  ctx.lineWidth = grosor;
  ctx.beginPath();
  ctx.moveTo(0, grosor * 2);
  ctx.lineTo(0, -largo);
  ctx.stroke();
  ctx.restore();
}

// Colocarlo es responsabilidad de quien llama
ctx.save();
ctx.translate(200, 150);
pintarReloj(ctx, 90, 10, 25);
ctx.restore();
