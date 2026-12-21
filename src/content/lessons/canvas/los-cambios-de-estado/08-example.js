// Carisimo dentro de un bucle
ctx.shadowBlur = 20;
ctx.shadowColor = 'rgba(0,0,0,0.4)';
for (const o of objetos) ctx.fill(o.ruta);

// Barato: la sombra se dibuja una vez en una cache y se copia
