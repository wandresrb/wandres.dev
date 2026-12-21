const dpr = window.devicePixelRatio;   // supongamos 2
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
ctx.lineWidth = 1;

// dpr=2 -> grosor real 2 px del buffer -> alinear a entero logico
ctx.beginPath(); ctx.moveTo(30, 10); ctx.lineTo(30, 90); ctx.stroke();  // nitida

// La receta "suma 0.5" aqui hace lo contrario de lo que promete
ctx.beginPath(); ctx.moveTo(70.5, 10); ctx.lineTo(70.5, 90); ctx.stroke(); // borrosa
