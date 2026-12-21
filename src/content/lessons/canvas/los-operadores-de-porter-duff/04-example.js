// Recortar una foto con una forma cualquiera
ctx.drawImage(foto, 0, 0);
ctx.globalCompositeOperation = 'destination-in';
ctx.beginPath();
ctx.roundRect(20, 20, 200, 200, 40);
ctx.fill();
ctx.globalCompositeOperation = 'source-over';
