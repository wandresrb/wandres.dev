ctx.font = '600 20px system-ui';
ctx.shadowColor = 'rgba(0,0,0,0.85)';
ctx.shadowBlur = 6;
ctx.shadowOffsetX = 0;
ctx.shadowOffsetY = 1;
ctx.fillStyle = '#fff';
ctx.fillText('Etiqueta sobre imagen', 20, 40);
ctx.shadowBlur = 0;                       // restaurar SIEMPRE
ctx.shadowColor = 'rgba(0,0,0,0)';
