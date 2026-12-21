ctx.save();
ctx.beginPath();
ctx.rect(40, 40, 240, 180);
ctx.clip();                       // confina todo lo que sigue

ctx.drawImage(foto, 40, 40, 240, 180);
ctx.globalCompositeOperation = 'destination-in';
const g = ctx.createLinearGradient(0, 40, 0, 220);
g.addColorStop(0, 'rgba(0,0,0,1)');
g.addColorStop(1, 'rgba(0,0,0,0)');
ctx.fillStyle = g;
ctx.fillRect(40, 40, 240, 180);

ctx.restore();                     // recupera el operador Y el recorte
