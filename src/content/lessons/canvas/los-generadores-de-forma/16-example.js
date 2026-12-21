const p = new Path2D(linea(datos));   // sin context: devuelve la cadena
ctx.stroke(p);
ctx.isPointInStroke(p, ratonX, ratonY);
