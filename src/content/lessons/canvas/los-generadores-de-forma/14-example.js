const ctx = lienzo.getContext('2d');

const linea = line()
  .x(d => x(d.fecha))
  .y(d => y(d.valor))
  .context(ctx);          // ahora emite llamadas al contexto, no una cadena

ctx.beginPath();
linea(datos);             // llama a ctx.moveTo, ctx.lineTo, ctx.bezierCurveTo...
ctx.strokeStyle = '#89b4fa';
ctx.lineWidth = 2;
ctx.stroke();
