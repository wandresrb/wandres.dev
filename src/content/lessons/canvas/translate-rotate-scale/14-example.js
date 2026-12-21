ctx.save();
ctx.scale(4, 1);
ctx.beginPath();
ctx.rect(10, 10, 30, 60);
ctx.restore();          // la ruta ya esta construida en coordenadas absolutas
ctx.lineWidth = 2;
ctx.stroke();           // grosor uniforme
