// Peor: 200 cambios de estado
for (const b of barras) { ctx.fillStyle = b.color; ctx.fillRect(...); }

// Mejor cuando hay pocos colores: agrupar por color
for (const [color, grupo] of porColor) {
  ctx.fillStyle = color;
  for (const b of grupo) ctx.fillRect(b.x, b.y, b.w, b.h);
}
