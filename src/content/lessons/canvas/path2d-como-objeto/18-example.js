export const FORMAS = (() => {
  const marcador = new Path2D();
  marcador.moveTo(0, 0);
  marcador.bezierCurveTo(-12, -14, -14, -24, -8, -30);
  marcador.arc(0, -32, 8, Math.PI, 0);
  marcador.bezierCurveTo(14, -24, 12, -14, 0, 0);
  marcador.closePath();

  const estrella = new Path2D();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 7 : 16;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    const x = r * Math.cos(a), y = r * Math.sin(a);
    i === 0 ? estrella.moveTo(x, y) : estrella.lineTo(x, y);
  }
  estrella.closePath();

  const cuadrado = new Path2D();
  cuadrado.roundRect(-12, -12, 24, 24, 5);

  return { marcador, estrella, cuadrado };
})();
