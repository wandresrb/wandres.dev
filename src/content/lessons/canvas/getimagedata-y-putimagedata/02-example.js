const datos = ctx.getImageData(x, y, ancho, alto, ajustes);
ctx.putImageData(datos, dx, dy);
ctx.putImageData(datos, dx, dy, sucioX, sucioY, sucioAncho, sucioAlto);
