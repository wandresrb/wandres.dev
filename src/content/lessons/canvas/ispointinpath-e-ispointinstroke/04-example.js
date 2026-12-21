const dpr = window.devicePixelRatio || 1;
ctx.setTransform(dpr, 0, 0, dpr, 0, 0);   // como en todo el resto del codigo

const ruta = new Path2D();
ruta.arc(120, 90, 40, 0, Math.PI * 2);    // unidades logicas
ctx.fill(ruta);

// xLogico e yLogico vienen del evento en pixeles CSS
ctx.isPointInPath(ruta, xLogico, yLogico);              // FALSO en pantalla retina
ctx.isPointInPath(ruta, xLogico * dpr, yLogico * dpr);  // correcto
