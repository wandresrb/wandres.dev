ctx.save();                              // imprescindible
ctx.beginPath();
ctx.arc(150, 150, 100, 0, Math.PI * 2);
ctx.clip();
ctx.drawImage(foto, 0, 0, 300, 300);     // recortada en circulo
ctx.restore();                            // unica forma de recuperar el canvas
