// Malo: el estado esta en los pixeles y no hay vuelta atras
ctx.fillStyle = '#89b4fa';
ctx.fillRect(x, y, w, h);

// Bien: el estado esta en datos, el canvas es solo la proyeccion
const escena = [{ tipo: 'rect', x, y, w, h, color: '#89b4fa' }];

function pintar(ctx, escena) {
  ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  for (const f of escena) {
    ctx.fillStyle = f.color;
    if (f.tipo === 'rect') ctx.fillRect(f.x, f.y, f.w, f.h);
  }
}
