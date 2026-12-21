ctx.save();
ctx.beginPath();
ctx.roundRect(20, 20, 200, 140, 16);
ctx.clip();
ctx.drawImage(foto, 0, 0, 240, 180);
ctx.restore();                    // sin esto, el recorte es para siempre
