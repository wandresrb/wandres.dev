// A: relleno y luego borde -> el borde tapa el relleno por dentro
ctx.fill(); ctx.stroke();

// B: borde y luego relleno -> el relleno tapa la mitad interior del borde,
//    el borde se ve la mitad de grueso
ctx.stroke(); ctx.fill();
