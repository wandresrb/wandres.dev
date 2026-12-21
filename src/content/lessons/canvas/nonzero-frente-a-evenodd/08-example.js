// 1. arc y ellipse: el ultimo parametro
ctx.arc(cx, cy, r, 0, Math.PI * 2, true);

// 2. rect: dimensiones negativas
ctx.rect(x + w, y + h, -w, -h);

// 3. poligono a mano: recorrer los puntos al reves
for (let i = puntos.length - 1; i >= 0; i--) { /* lineTo */ }
