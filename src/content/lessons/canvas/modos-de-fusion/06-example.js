// Diff visual entre dos renderizados
ctx.drawImage(referencia, 0, 0);
ctx.globalCompositeOperation = 'difference';
ctx.drawImage(actual, 0, 0);
ctx.globalCompositeOperation = 'source-over';
// Todo lo que no sea negro es una diferencia
