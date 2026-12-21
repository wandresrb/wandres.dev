// Bug clasico: dos circulos unidos por una raya
ctx.beginPath();
ctx.arc(60, 60, 30, 0, Math.PI * 2);
ctx.arc(160, 60, 30, 0, Math.PI * 2);   // conecta desde el final del primero
ctx.stroke();

// Correcto: un moveTo antes de cada arco, o rutas separadas
ctx.beginPath();
ctx.moveTo(90, 60);  ctx.arc(60, 60, 30, 0, Math.PI * 2);
ctx.moveTo(190, 60); ctx.arc(160, 60, 30, 0, Math.PI * 2);
ctx.stroke();
