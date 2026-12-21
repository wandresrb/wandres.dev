ctx.fillStyle = '#a6e3a1';
ctx.fillRect(0, 0, 300, 200);          // fondo verde

ctx.globalCompositeOperation = 'source-in';
ctx.fillStyle = '#f38ba8';
ctx.fillRect(50, 50, 100, 100);
// Resultado: SOLO queda el rectangulo rosa. Todo el verde ha desaparecido,
// porque source-in conserva el destino solo donde hay origen.
