const dpr = window.devicePixelRatio || 1;

const marcador = new Sprite({
  ancho: 28, alto: 36, margen: 12, dpr,
  pintar: c => {
    c.shadowColor = 'rgba(0,0,0,0.45)';
    c.shadowBlur = 8;
    c.shadowOffsetY = 3;
    c.fillStyle = '#f38ba8';
    c.beginPath();
    c.moveTo(14, 36);
    c.bezierCurveTo(0, 20, 0, 10, 6, 5);
    c.arc(14, 8, 8, Math.PI, 0);
    c.bezierCurveTo(28, 10, 28, 20, 14, 36);
    c.fill();
  },
});

function dibujar(ctx, puntos) {
  for (const p of puntos) marcador.copiarEn(ctx, p.x - 14, p.y - 36);
}
