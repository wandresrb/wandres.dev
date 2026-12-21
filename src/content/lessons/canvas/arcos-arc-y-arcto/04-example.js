// Circulo completo
ctx.beginPath();
ctx.arc(100, 100, 60, 0, Math.PI * 2);
ctx.fillStyle = '#f9e2af';
ctx.fill();

// Sector de 0 a 90 grados: cuarto INFERIOR derecho
ctx.beginPath();
ctx.moveTo(250, 100);                          // al centro, para cerrar el sector
ctx.arc(250, 100, 60, 0, Math.PI / 2);
ctx.closePath();
ctx.fillStyle = '#f38ba8';
ctx.fill();
