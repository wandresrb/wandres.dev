ctx.beginPath();
ctx.moveTo(40, 160);
ctx.quadraticCurveTo(150, 20, 260, 160);
ctx.strokeStyle = '#89b4fa'; ctx.lineWidth = 3;
ctx.stroke();

// Visualizar el control y las tangentes: imprescindible mientras aprendes
ctx.beginPath();
ctx.moveTo(40, 160); ctx.lineTo(150, 20); ctx.lineTo(260, 160);
ctx.strokeStyle = '#585b70'; ctx.lineWidth = 1;
ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
