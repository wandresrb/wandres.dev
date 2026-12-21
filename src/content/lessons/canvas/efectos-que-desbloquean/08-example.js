function crearLuz(radio, color) {
  const c = document.createElement('canvas');
  c.width = c.height = radio * 2;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(radio, radio, 0, radio, radio, radio);
  g.addColorStop(0, color);
  g.addColorStop(0.4, color.replace(/[\d.]+\)$/, '0.25)'));
  g.addColorStop(1, color.replace(/[\d.]+\)$/, '0)'));
  x.fillStyle = g;
  x.fillRect(0, 0, radio * 2, radio * 2);
  return c;
}

const luzCalida = crearLuz(128, 'rgba(249,226,175,1)');
const luzFria = crearLuz(128, 'rgba(137,180,250,1)');

function pintarLuces(ctx, luces) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const l of luces) {
    const t = l.intensidad;
    ctx.globalAlpha = t;
    const d = l.radio * 2;
    ctx.drawImage(l.textura, l.x - l.radio, l.y - l.radio, d, d);
  }
  ctx.restore();
}
